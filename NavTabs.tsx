import { useLayoutEffect, useRef, useState } from "react";
import { followStudyLink } from "./study-navigation";

type NavTabsProps<T extends string> = {
  items: readonly T[];
  selected: T;
  hrefFor: (item: T) => string;
  onSelect: (item: T) => void;
};

type IndicatorBounds = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export default function NavTabs<T extends string>({
  items,
  selected,
  hrefFor,
  onSelect,
}: NavTabsProps<T>) {
  const nav = useRef<HTMLElement>(null);
  const links = useRef(new Map<T, HTMLAnchorElement>());
  const [indicator, setIndicator] = useState<IndicatorBounds | null>(null);

  useLayoutEffect(() => {
    const currentNav = nav.current;
    const currentLink = links.current.get(selected);
    if (!currentNav || !currentLink) {
      setIndicator(null);
      return;
    }

    const updateIndicator = () => {
      const navBounds = currentNav.getBoundingClientRect();
      const linkBounds = currentLink.getBoundingClientRect();
      setIndicator({
        x: linkBounds.left - navBounds.left,
        y: linkBounds.top - navBounds.top,
        width: linkBounds.width,
        height: linkBounds.height,
      });
    };

    updateIndicator();
    const resizeObserver = new ResizeObserver(updateIndicator);
    resizeObserver.observe(currentNav);
    return () => resizeObserver.disconnect();
  }, [selected, items]);

  return (
    <nav className="fieldnotes-nav" id="study-navigation" aria-label="Main navigation" ref={nav}>
      {indicator && (
        <span
          aria-hidden="true"
          className="fieldnotes-tab-indicator"
          style={{
            width: indicator.width,
            height: indicator.height,
            transform: `translate3d(${indicator.x}px, ${indicator.y}px, 0)`,
          }}
        />
      )}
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
          {item}
        </a>
      ))}
    </nav>
  );
}
