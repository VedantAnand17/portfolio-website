import type { ImageMetadata } from "astro";
import { getImage } from "astro:assets";

const images = import.meta.glob<ImageMetadata>(
  "../../public/*.{png,jpg,jpeg,webp}",
  { import: "default" }
);

/** Resizes a root-level public image at build time. */
export async function resizePublicImage(
  path: string,
  width: number,
  widths?: number[]
) {
  const loadImage = images[`../../public${path}`];
  if (!loadImage) {
    throw new Error(`Missing public image: ${path}`);
  }
  return getImage({ src: await loadImage(), width, widths, format: "webp" });
}
