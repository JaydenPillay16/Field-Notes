import { useLayoutEffect, useRef, useState } from "react";

type NavTabsProps<T extends string> = {
  items: readonly T[];
  selected: T;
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
  onSelect,
}: NavTabsProps<T>) {
  const nav = useRef<HTMLElement>(null);
  const buttons = useRef(new Map<T, HTMLButtonElement>());
  const [indicator, setIndicator] = useState<IndicatorBounds | null>(null);

  useLayoutEffect(() => {
    const currentNav = nav.current;
    const currentButton = buttons.current.get(selected);
    if (!currentNav || !currentButton) return;

    const updateIndicator = () => {
      const navBounds = currentNav.getBoundingClientRect();
      const buttonBounds = currentButton.getBoundingClientRect();
      setIndicator({
        x: buttonBounds.left - navBounds.left,
        y: buttonBounds.top - navBounds.top,
        width: buttonBounds.width,
        height: buttonBounds.height,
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
        <button
          aria-current={item === selected ? "page" : undefined}
          key={item}
          onClick={() => onSelect(item)}
          ref={(button) => {
            if (button) buttons.current.set(item, button);
            else buttons.current.delete(item);
          }}
          type="button"
        >
          {item}
        </button>
      ))}
    </nav>
  );
}
