import fs from "node:fs";
import path from "node:path";

import type { Element, Root } from "hast";
import { rehypePrettyCode } from "rehype-pretty-code";
import type { Theme } from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import rehypeStringify from "rehype-stringify";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { bundledThemes } from "shiki";
import { unified } from "unified";
import { parse } from "yaml";

const maxFilenameBytes = 255;

// Min themes, with the colors below 4.5:1 on the code background replaced.
const [minLight, minDark] = await Promise.all([
  bundledThemes["min-light"](),
  bundledThemes["min-dark"](),
]);
const codeThemes: Record<"dark" | "light", Theme> = {
  light: {
    ...minLight.default,
    colorReplacements: {
      "#1976d2": "#1565c0",
      "#22863a": "#1b7332",
      "#c2c3c5": "#6b6d72",
      "#cd9731": "#7a5a12",
      "#ff9800": "#8f5300",
    },
  } as Theme,
  dark: {
    ...minDark.default,
    colorReplacements: {
      "#1976d2": "#4a9be6",
      "#316bcd": "#6c9be8",
      "#6b737c": "#8b949e",
      "#800080": "#d07ad0",
      "#cd3131": "#f26d6d",
    },
  } as Theme,
};

function visitArticleImages(node: Root | Element) {
  if (
    node.type === "element" &&
    node.tagName === "img" &&
    node.properties.src === "/blog/concentrated-liquidity/banner-960.webp"
  ) {
    Object.assign(node.properties, {
      width: 960,
      height: 320,
      loading: "lazy",
      decoding: "async",
      srcSet:
        "/blog/concentrated-liquidity/banner-480.webp 480w, /blog/concentrated-liquidity/banner-960.webp 960w",
      sizes: "(max-width: 640px) calc(100vw - 32px), 624px",
    });
  }
  for (const child of node.children) {
    if (child.type === "element") {
      visitArticleImages(child);
    }
  }
}

function articleImages() {
  return visitArticleImages;
}

function getMDXFiles(dir: string) {
  return fs.readdirSync(dir).filter((file) => path.extname(file) === ".mdx");
}

export async function markdownToHTML(markdown: string) {
  const p = await unified()
    .use(remarkParse)
    .use(remarkRehype)
    .use(rehypeSlug)
    .use(articleImages)
    .use(rehypePrettyCode, {
      // https://rehype-pretty.pages.dev/#usage
      theme: codeThemes,
      keepBackground: false,
    })
    .use(rehypeStringify)
    .process(markdown);

  return p.toString();
}

export function postPath(slug: string) {
  return `/blog/${encodeURIComponent(slug)}`;
}

export async function getPost(slug: string) {
  const filename = `${slug}.mdx`;
  if (
    slug === "." ||
    slug === ".." ||
    slug.includes("\0") ||
    slug.includes("/") ||
    slug.includes("\\") ||
    Buffer.byteLength(filename, "utf-8") > maxFilenameBytes
  ) {
    return null;
  }
  const filePath = path.join(process.cwd(), "content", filename);
  let source: string;
  try {
    source = fs.readFileSync(filePath, "utf-8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return null;
    }
    throw error;
  }
  const parts =
    /^---\r?\n(?<frontmatter>[\s\S]*?)\r?\n---\r?\n(?<body>[\s\S]*)$/.exec(
      source
    );
  if (!parts?.groups) {
    throw new Error(`Missing frontmatter: ${slug}`);
  }
  const metadata = parse(parts.groups.frontmatter);
  if (
    typeof metadata?.title !== "string" ||
    typeof metadata?.summary !== "string" ||
    typeof metadata?.publishedAt !== "string"
  ) {
    throw new TypeError(`Invalid article metadata: ${slug}`);
  }
  const rawContent = parts.groups.body;
  const content = await markdownToHTML(rawContent);
  return {
    metadata,
    readingMinutes: Math.max(
      1,
      Math.ceil(rawContent.trim().split(/\s+/).length / 200)
    ),
    slug,
    source: content,
  };
}

async function getAllPosts(dir: string) {
  const mdxFiles = getMDXFiles(dir);
  return Promise.all(
    mdxFiles.map(async (file) => {
      const slug = path.basename(file, path.extname(file));
      const post = await getPost(slug);
      if (!post) {
        throw new Error(`Missing article: ${slug}`);
      }
      return post;
    })
  );
}

export async function getBlogPosts() {
  return getAllPosts(path.join(process.cwd(), "content"));
}
