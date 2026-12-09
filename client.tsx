import "./client-styles.css";

const root = document.getElementById("root");

if (root instanceof HTMLElement) {
  let loading = false;
  let requestedMenu = false;
  const queueMenu = (event: MouseEvent) => {
    if (!(event.target instanceof Element) || !event.target.closest(".fieldnotes-menu")) return;
    requestedMenu = true;
    start();
  };
  const start = () => {
    if (loading) return;
    loading = true;
    root.removeEventListener("pointerdown", start);
    root.removeEventListener("focusin", start);
    void import("./browser-app").then(({ mountApp }) => {
      root.removeEventListener("click", queueMenu);
      mountApp(root, requestedMenu);
    }).catch(() => {
      const status = document.getElementById("study-link-status");
      const message = status?.querySelector("p");
      const retry = status?.querySelector("button");
      if (message && retry) {
        message.textContent = "Fieldnotes couldn’t open this study page.";
        retry.hidden = false;
        retry.addEventListener("click", () => location.reload());
      }
    });
  };

  const deepLink = window.location.hash.length > 2 && window.location.hash.startsWith("#/");
  if (root.firstElementChild && !deepLink) {
    root.addEventListener("click", queueMenu);
    root.addEventListener("pointerdown", start);
    root.addEventListener("focusin", start);
    // Give the published HTML a frame before React starts work on the study tools.
    requestAnimationFrame(() => requestAnimationFrame(start));
  } else {
    start();
  }
}
