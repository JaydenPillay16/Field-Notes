import { useLayoutEffect, useRef } from "react";
import { StudyGlyph } from "./StudyIcon";
import { followStudyLink } from "./study-navigation";

type NavTabsProps<T extends string> = {
  items: readonly T[];
  selected: T;
  hrefFor: (item: T) => string;
  onSelect: (item: T) => void;
};

const icons = new Map<string, React.ComponentProps<typeof StudyGlyph>["kind"]>([
  ["Study desk", "book"], ["Syllabus", "syllabus"], ["Flashcards", "cards"],
  ["Practice", "practice"], ["Cheat sheet", "reference"], ["Resources", "citation"],
]);

export default function NavTabs<T extends string>({
  items,
  selected,
  hrefFor,
  onSelect,
}: NavTabsProps<T>) {
  const nav = useRef<HTMLElement>(null);
  const links = useRef(new Map<T, HTMLAnchorElement>());
  const indicator = useRef<HTMLSpanElement>(null);
  const motion = useRef({ x: 0, speed: 0, ready: false });

  useLayoutEffect(() => {
    const currentNav = nav.current;
    const currentLink = links.current.get(selected);
    const pill = indicator.current;
    const state = motion.current;
    if (!pill || !currentNav || !currentLink) {
      state.ready = false;
      if (pill) pill.hidden = true;
      return;
    }
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = performance.now();
    let target = NaN;
    const paint = () => {
      pill.style.transform = `translate3d(${state.x}px,0,0)`;
    };
    // Exact critically damped solution. Retargeting preserves position and velocity.
    const move = (now: number) => {
      const dt = Math.max(0, now - last) / 1000;
      last = now;
      const offset = state.x - target;
      const impulse = state.speed + 26 * offset;
      const decay = Math.exp(-26 * dt);
      state.x = target + (offset + impulse * dt) * decay;
      state.speed = (state.speed - 26 * impulse * dt) * decay;
      if (Math.abs(state.x - target) < .1 && Math.abs(state.speed) < 2) {
        state.x = target;
        state.speed = 0;
      } else frame = requestAnimationFrame(move);
      paint();
    };
    const updateIndicator = () => {
      const desktop = getComputedStyle(currentNav).display === "flex";
      pill.hidden = !desktop;
      if (!desktop) {
        cancelAnimationFrame(frame);
        state.ready = false;
        return;
      }
      const x = currentLink.offsetLeft;
      pill.style.width = currentLink.offsetWidth + "px";
      pill.style.height = currentLink.offsetHeight + "px";
      pill.style.top = currentLink.offsetTop + "px";
      if (state.ready && target === x && !reduced.matches) return;
      cancelAnimationFrame(frame);
      target = x;
      if (!state.ready || reduced.matches) {
        state.x = x;
        state.speed = 0;
        state.ready = true;
        paint();
      } else {
        last = performance.now();
        frame = requestAnimationFrame(move);
      }
    };

    updateIndicator();
    const resizeObserver = new ResizeObserver(updateIndicator);
    resizeObserver.observe(currentNav);
    resizeObserver.observe(currentLink);
    reduced.addEventListener("change", updateIndicator);
    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      reduced.removeEventListener("change", updateIndicator);
    };
  }, [selected, items]);

  return (
    <nav className="fieldnotes-nav" id="study-navigation" aria-label="Main navigation" ref={nav}>
      <span ref={indicator} hidden aria-hidden="true" className="fieldnotes-tab-indicator" />
      {items.map((item) => (
        <a
          aria-current={item === selected ? "page" : undefined}
          href={hrefFor(item)}
          key={item}
          onClick={(event) => followStudyLink(event, () => onSelect(item))}
          ref={(link) => {
            if (link) links.current.set(item, link);
            else links.current.delete(item);
          }}
        >
          <StudyGlyph kind={icons.get(item) ?? "book"} size={20} />
          {item}
        </a>
      ))}
    </nav>
  );
}
