/**
 * Copies a button's data-copy text, or the code block it heads when empty.
 * Buttons are hidden in the HTML and shown only where copying can work.
 */
const buttons = navigator.clipboard
  ? document.querySelectorAll<HTMLButtonElement>("button[data-copy]")
  : [];
if (buttons.length > 0) {
  const status = document.createElement("p");
  status.className = "sr-only";
  status.role = "status";
  document.body.append(status);

  for (const button of buttons) {
    const label = button.textContent;
    let timer: ReturnType<typeof setTimeout>;
    button.hidden = false;
    button.addEventListener("click", async () => {
      const text =
        button.dataset.copy ||
        button.closest("figure")?.querySelector("code")?.textContent ||
        "";
      let message = "Copied";
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        message = "Copy failed";
      }
      button.textContent = message;
      status.textContent = message;
      clearTimeout(timer);
      timer = setTimeout(() => {
        button.textContent = label;
        status.textContent = "";
      }, 2000);
    });
  }
}
