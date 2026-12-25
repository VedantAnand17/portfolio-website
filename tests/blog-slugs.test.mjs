import assert from "node:assert/strict";
import { readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";

import {
  getBlogPosts,
  getBlogPostSummaries,
  getPost,
  postPath,
} from "../src/data/blog.ts";

const fixturePaths = [
  path.join(process.cwd(), "content", "ReleaseNotes.mdx"),
  path.join(process.cwd(), "content", "Release?Notes.mdx"),
];
const fixture = (title) => `---
title: "${title}"
publishedAt: "2026-10-08"
summary: "A slug fixture."
---

## Update

This temporary article verifies filename handling.
`;

test("blog summaries track edits and preserve mixed-case and reserved slugs", async () => {
  const originalFixtures = await Promise.all(
    fixturePaths.map(async (fixturePath) => {
      try {
        return { fixturePath, source: await readFile(fixturePath) };
      } catch (error) {
        if (error.code === "ENOENT") {
          return { fixturePath, source: null };
        }
        throw error;
      }
    })
  );
  try {
    await Promise.all([
      writeFile(fixturePaths[0], fixture("Release Notes")),
      writeFile(fixturePaths[1], fixture("Release Notes With Punctuation")),
    ]);
    const mixedCase = await getPost("ReleaseNotes");
    const reserved = await getPost("Release?Notes");
    assert.equal(mixedCase?.slug, "ReleaseNotes");
    assert.equal(reserved?.slug, "Release?Notes");
    assert.equal(postPath("Release?Notes"), "/blog/Release%3FNotes");
    assert.equal(await getPost("../README"), null);

    const posts = await getBlogPosts();
    assert.ok(posts.some((post) => post.slug === "Release?Notes"));
    assert.deepEqual(
      getBlogPostSummaries(),
      posts.map(({ metadata, readingMinutes, slug }) => ({
        metadata,
        readingMinutes,
        slug,
      }))
    );

    await writeFile(
      fixturePaths[0],
      fixture("Edited Notes") + "word ".repeat(200)
    );
    const edited = getBlogPostSummaries().find(
      (post) => post.slug === "ReleaseNotes"
    );
    assert.equal(edited.metadata.title, "Edited Notes");
    assert.equal(edited.readingMinutes, 2);
  } finally {
    await Promise.all(
      originalFixtures.map(async ({ fixturePath, source }) => {
        if (source === null) {
          await unlink(fixturePath).catch((error) => {
            if (error.code !== "ENOENT") {
              throw error;
            }
          });
          return;
        }
        await writeFile(fixturePath, source);
      })
    );
  }
});
