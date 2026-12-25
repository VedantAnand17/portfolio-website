import fs from "node:fs";
import path from "node:path";

import type { Element, Root } from "hast";
import { toString } from "hast-util-to-string";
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

/** Gives every code block a header with its file name or language, and Copy. */
function addCodeHeader(node: Root | Element) {
  const children = node.children as Element[];
  const pre = children.find((child) => child.tagName === "pre");
  if (
    pre &&
    node.type === "element" &&
    "data-rehype-pretty-code-figure" in node.properties
  ) {
    const caption = children.find((child) => child.tagName === "figcaption");
    const label = caption
      ? toString(caption)
      : String(pre.properties["data-language"] ?? "");
    node.children = [
      {
        type: "element",
        tagName: "figcaption",
        properties: {},
        children: [
          {
            type: "element",
            tagName: "span",
            properties: {},
            children: [{ type: "text", value: label }],
          },
          {
            type: "element",
            tagName: "button",
            // The copy script shows the button once it works.
            properties: { type: "button", hidden: true, "data-copy": "" },
            children: [{ type: "text", value: "Copy" }],
          },
        ],
      },
      pre,
    ];
    return;
  }
  for (const child of children) {
    if (child.type === "element") {
      addCodeHeader(child);
    }
  }
}

function codeHeaders() {
  return addCodeHeader;
}

function listHeadings() {
  return (tree: Root, file: { data: Record<string, unknown> }) => {
    file.data.headings = tree.children
      .filter((node) => node.type === "element" && node.tagName === "h2")
      .map((node) => ({
        id: String((node as Element).properties.id),
        text: toString(node),
      }));
  };
}

async function renderMarkdown(markdown: string) {
  const file = await unified()
    .use(remarkParse)
    .use(remarkRehype)
    .use(rehypeSlug)
    .use(listHeadings)
    .use(articleImages)
    .use(rehypePrettyCode, {
      // https://rehype-pretty.pages.dev/#usage
      theme: codeThemes,
      keepBackground: false,
    })
    .use(codeHeaders)
    .use(rehypeStringify)
    .process(markdown);

  return {
    headings: file.data.headings as { id: string; text: string }[],
    html: file.toString(),
  };
}

export async function markdownToHTML(markdown: string) {
  const { html } = await renderMarkdown(markdown);
  return html;
}

export function postPath(slug: string) {
  return `/blog/${encodeURIComponent(slug)}`;
}

function readPost(slug: string) {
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
  const markdown = parts.groups.body;
  return {
    markdown,
    summary: {
      metadata,
      readingMinutes: Math.max(
        1,
        Math.ceil(markdown.trim().split(/\s+/).length / 200)
      ),
      slug,
    },
  };
}

async function renderPost(post: NonNullable<ReturnType<typeof readPost>>) {
  const { headings, html } = await renderMarkdown(post.markdown);
  return { ...post.summary, headings, source: html };
}

export async function getPost(slug: string) {
  const post = readPost(slug);
  return post ? renderPost(post) : null;
}

/** Read the current articles in publication order, newest first. */
function readBlogPosts() {
  const files = getMDXFiles(path.join(process.cwd(), "content"));
  const posts = files.map((file) => {
    const slug = path.basename(file, path.extname(file));
    const post = readPost(slug);
    if (!post) {
      throw new Error(`Missing article: ${slug}`);
    }
    return post;
  });
  return posts.toSorted(
    (a, b) =>
      new Date(b.summary.metadata.publishedAt).getTime() -
      new Date(a.summary.metadata.publishedAt).getTime()
  );
}

export function getBlogPostSummaries() {
  return readBlogPosts().map((post) => post.summary);
}

export async function getBlogPosts() {
  return Promise.all(readBlogPosts().map(renderPost));
}
