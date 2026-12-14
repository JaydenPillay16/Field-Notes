import { useLayoutEffect, useRef, type PointerEvent, type MouseEvent } from "react";

type Touch = PointerEvent<HTMLElement>;
type Drag = {
  id: number; start: number; top: number; origin: number; width: number;
  last: number; time: number; speed: number; horizontal: boolean; reduced: boolean;
};

function position(card: HTMLElement, x: number, width: number) {
  card.style.transform = x ? `translate3d(${x}px,0,0) rotate(${x / width * 9}deg)` : "";
}

// Keep the outgoing face visible while the rating and next card commit immediately.
function depart(card: HTMLElement, x: number, speed: number) {
  const ghost = card.cloneNode(true) as HTMLElement;
  ghost.inert = true;
  ghost.removeAttribute("aria-labelledby");
  ghost.querySelectorAll("[id]").forEach(node => node.removeAttribute("id"));
  ghost.classList.add("flash-departing");
  ghost.style.height = card.offsetHeight + "px";
  card.parentElement!.append(ghost);
  const end = Math.sign(x) * (innerWidth + card.offsetWidth) / 2;
  const duration = Math.max(140, Math.min(310, Math.abs(end - x) / Math.max(.8, Math.abs(speed))));
  const animation = ghost.animate([
    { transform: card.style.transform, opacity: 1 },
    { transform: `translate3d(${end}px,0,0) rotate(${Math.sign(x) * 11}deg)`, opacity: 0 },
  ], { duration, easing: "cubic-bezier(.2,.55,.5,1)", fill: "forwards" });
  animation.onfinish = animation.oncancel = () => ghost.remove();
}

export function useCardSwipe(review: object, rate: (days: number) => void, reveal: () => void) {
  const drag = useRef<Drag | null>(null);
  const x = useRef(0);
  const frame = useRef(0);
  const suppressTap = useRef(false);
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const card = ref.current;
    return () => {
      cancelAnimationFrame(frame.current);
      drag.current = null;
      x.current = 0;
      if (card) {
        position(card, 0, 1);
        delete card.dataset.swipe;
      }
    };
  }, [review]);

  function down(e: Touch) {
    if (!e.isPrimary || e.pointerType === "mouse" || e.button !== 0) return;
    suppressTap.current = false;
    drag.current = {
      id: e.pointerId, start: e.clientX, top: e.clientY, origin: 0, width: e.currentTarget.offsetWidth,
      last: e.clientX, time: e.timeStamp, speed: 0, horizontal: false,
      reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
    };
  }

  function move(e: Touch) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.start;
    const dy = e.clientY - d.top;
    if (!d.horizontal) {
      if (Math.hypot(dx, dy) < 10) return;
      suppressTap.current = true;
      if (Math.abs(dx) < Math.abs(dy) * 1.2) {
        drag.current = null;
        return;
      }
      cancelAnimationFrame(frame.current);
      d.origin = x.current;
      d.horizontal = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const dt = e.timeStamp - d.time;
    if (dt > 0) d.speed = .35 * d.speed + .65 * (e.clientX - d.last) / dt;
    d.last = e.clientX;
    d.time = e.timeStamp;
    x.current = d.origin + dx;
    if (!d.reduced) position(e.currentTarget, x.current, d.width);
    e.currentTarget.dataset.swipe = x.current > 0 ? "known" : "again";
  }

  function finish(e: Touch) {
    if (e.type === "lostpointercapture" && e.target !== e.currentTarget) return;
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.horizontal) return;
    const card = e.currentTarget;
    const offset = x.current;
    const speed = e.timeStamp - d.time > 80 ? 0 : Math.max(-2, Math.min(2, d.speed));
    const projected = offset + speed * 135;
    const commit = e.type === "pointerup" && Math.abs(e.clientX - d.start) >= 32 &&
      Math.sign(offset) === Math.sign(projected) && Math.abs(projected) >= d.width * .29;
    if (commit && !d.reduced) depart(card, offset, speed);
    delete card.dataset.swipe;
    if (commit || d.reduced) {
      position(card, 0, d.width);
      x.current = 0;
      if (commit) rate(offset > 0 ? 7 : 0);
      return;
    }
    const start = performance.now();
    const settle = (now: number) => {
      const t = Math.max(0, now - start) / 1000;
      x.current = (offset + (speed * 1000 + 23 * offset) * t) * Math.exp(-23 * t);
      if (t > .48) x.current = 0;
      else frame.current = requestAnimationFrame(settle);
      position(card, x.current, d.width);
    };
    frame.current = requestAnimationFrame(settle);
  }

  function click(e: MouseEvent<HTMLElement>) {
    if (suppressTap.current && e.detail) {
      e.preventDefault();
      e.stopPropagation();
    } else if (!(e.target as Element).closest("button") && !window.getSelection()?.toString()) {
      reveal();
    }
    suppressTap.current = false;
  }
  return { ref, onPointerDown: down, onPointerMove: move, onPointerUp: finish,
    onPointerCancel: finish, onLostPointerCapture: finish, onClickCapture: click };
}
