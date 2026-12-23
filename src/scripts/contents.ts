const links = [
  ...document.querySelectorAll<HTMLAnchorElement>("[data-contents-link]"),
];
const headings = links.map((link) =>
  document.querySelector<HTMLElement>(`#${CSS.escape(link.hash.slice(1))}`)
);

/** Marks the last heading above the upper third of the screen. */
const update = () => {
  const atEnd =
    innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
  const current = atEnd
    ? headings.length - 1
    : headings.findLastIndex(
        (heading) =>
          heading && heading.getBoundingClientRect().top <= innerHeight / 3
      );
  for (const [index, link] of links.entries()) {
    if (index === current) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  }
};

update();
addEventListener("scroll", update, { passive: true });
addEventListener("resize", update);
