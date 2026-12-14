import { useRef } from "react";

export default function ThemeToggle() {
  const pending = useRef(false);
  function toggle(button: HTMLButtonElement) {
    if (pending.current) return;
    const root = document.documentElement;
    const dark = root.dataset.theme !== "dark";
    const apply = () => {
      root.dataset.theme = dark ? "dark" : "light";
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#0b211b" : "#102d25");
      try { localStorage.setItem("fieldnotes.theme", root.dataset.theme); } catch {}
    };
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      apply();
      return;
    }
    const box = button.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const radius = Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)));
    root.style.setProperty("--theme-origin", x + "px " + y + "px");
    root.style.setProperty("--theme-radius", radius + "px");
    root.classList.add("theme-reveal");
    pending.current = true;
    const transition = document.startViewTransition(apply);
    transition.finished.finally(() => {
      pending.current = false;
      root.classList.remove("theme-reveal");
      root.style.removeProperty("--theme-origin");
      root.style.removeProperty("--theme-radius");
    });
  }
  return (
    <button className="theme-toggle" type="button" onClick={event => toggle(event.currentTarget)}>
      <span className="to-dark">Switch to dark mode</span>
      <span className="to-light">Switch to light mode</span>
      <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <g className="to-dark">
          <path d="M20.7 14.1A9 9 0 0 1 9.9 3.3a9 9 0 1 0 10.8 10.8Z" fill="currentColor" fillOpacity=".13"/>
          <path d="M17 3v5m-2.5-2.5h5M21 10h.01"/>
        </g>
        <g className="to-light">
          <circle cx="12" cy="12" r="4.4" fill="currentColor" fillOpacity=".27"/>
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>
        </g>
      </svg>
    </button>
  );
}
