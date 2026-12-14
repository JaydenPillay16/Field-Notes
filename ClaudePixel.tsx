type Style = "classic" | "reader" | "scholar" | "graduate" | "coder" | "runner";

const reactions = {
  classic: ["Say hello", "rotate(-8deg) translateY(-1px)", "rotate(5deg)"],
  reader: ["Turn a page", "translateY(-1px)", "rotate(-4deg)"],
  scholar: ["Adjust glasses", "rotate(7deg)", "rotate(-3deg)"],
  graduate: ["Celebrate graduation", "translateY(-2px) rotate(5deg)", "translateY(.3px)"],
  coder: ["Run the code", "translateY(.6px) rotate(3deg)", "translateY(-.6px)"],
  runner: ["Sprint", "translateX(2px) rotate(6deg)", "translateX(-.5px)"],
} as const;

function reactToVisitor(button: HTMLButtonElement, style: Style) {
  const art = button.querySelector("g")!;
  if (art.getAnimations().length) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [, peak, settle] = reactions[style];
  const timing = { duration: 720, easing: "ease-out" };
  art.animate(reduced ? [{ opacity: 1 }, { opacity: .75 }, { opacity: 1 }]
    : { transform: ["none", peak, settle, "none"] }, timing);
  if (!reduced && style === "reader") {
    button.querySelector(".pixel-page")!.animate({
      transform: ["none", "scaleX(.1) skewY(-16deg)", "scaleX(-1)"],
      opacity: [0, 1, 1, 0],
    }, timing);
  }
  if (!reduced && style === "graduate") {
    button.querySelector(".pixel-cap")!.animate({
      transform: ["none", "translateY(-3px) rotate(12deg)", "none"],
    }, timing);
  }
  button.querySelector(".pixel-reaction")!.animate({ opacity: [0, 1, 1, 0] }, timing);
}

export default function ClaudePixel({ style }: { style: Style }) {
  const glasses = style === "scholar" || style === "coder";
  return (
    <button type="button" className="claude-pixel" data-style={style}
      aria-label={`Claude Code · ${reactions[style][0]}`}
      onPointerEnter={event => {
        if (event.pointerType === "mouse") reactToVisitor(event.currentTarget, style);
      }}
      onClick={event => reactToVisitor(event.currentTarget, style)}>
    <svg aria-hidden="true" viewBox="0 0 24 18" shapeRendering="crispEdges">
      <g style={{ transformOrigin: "12px 12px" }}>
      <path fill="var(--shell)" d="M6 5h12v8h-1v2h-1v-2h-1v2h-1v-2h-4v2H9v-2H8v2H7v-2H6v-2H4V9h2Z"/>
      <path className="pixel-arm" fill="var(--shell)" d="M17 9h3v2h-3z"/>
      <path fill="#261b19" d="M8 7h1v2H8zm7 0h1v2h-1z"/>
      {style === "runner" && <>
        <path fill="#ffedba" d="M5 4h13v2H5z"/>
        <path className="pixel-ribbon" fill="#ffedba" d="M2 3h3v2H2zm1 3h2v1H3z"/>
        <path fill="#206357" d="M6 5h12v1H6z"/>
      </>}
      {glasses && <g className="pixel-glasses">
        <path fill="#243532" fillRule="evenodd" d="M6 6h5v1h2V6h5v4h-5V8h-2v2H6zm1 1v2h3V7zm7 0v2h3V7z"/>
        <path fill="#fff0c7" d="M7 7h1v1H7zm7 0h1v1h-1z"/>
      </g>}
      {style === "reader" && <>
        <path fill="#235649" d="M5 10h6v1h2v-1h6v6h-6v1h-2v-1H5z"/>
        <path fill="#ffefcc" d="M6 10h5v5H6zm7 0h5v5h-5z"/>
        <path fill="#be995d" d="M7 11h3v1H7zm7 0h3v1h-3zm0 2h2v1h-2z"/>
        <path className="pixel-page" fill="#ffdf95" opacity="0" d="M12 10h6v5h-6z"/>
      </>}
      {style === "coder" && <>
        <path fill="#243532" stroke="#91b795" strokeWidth=".6" d="M9 11h12v6H9z"/>
        <path fill="#94dfb4" d="M11 12h1v1h-1zm1 1h1v1h-1zm-1 1h1v1h-1z"/>
        <path className="pixel-cursor" fill="#94dfb4" d="M14 14h2v1h-2z"/>
      </>}
      {style === "graduate" && <g className="pixel-cap">
        <path fill="#26443e" d="M4 3h4V2h8v1h4v1h-3v2H7V4H4z"/>
        <path fill="#e9b344" d="M18 3h1v3h1v2h-2zM2 5h1v2H2zm19 5h2v1h-2z"/>
      </g>}
      </g>
      <g className="pixel-reaction" opacity="0" fill="var(--shell)">
        {style === "classic" && <path d="M19 2h2v1h1V2h2v3h-1v1h-1v1h-1V6h-1V5h-1z"/>}
        {style === "reader" && <path d="M19 2h4v1h-4zm0 2h3v1h-3zm0 2h2v1h-2z"/>}
        {style === "scholar" && <path d="M19 1h1v2h2v1h-2v2h-1V4h-2V3h2z"/>}
        {style === "graduate" && <path d="M1 2h2v2H1zm20 2h2v2h-2zM3 12h1v2H3zm18 1h1v2h-1z"/>}
        {style === "coder" && <path fill="#82d9a0" d="M11 12h9v4h-9z"/>}
        {style === "coder" && <path fill="#16362a" d="M13 13h1v1h1v-1h1v-1h1v1h-1v1h-1v1h-1v-1h-1z"/>}
        {style === "runner" && <path d="M0 8h4v1H0zm1 3h4v1H1zm-1 3h3v1H0z"/>}
      </g>
    </svg>
    </button>
  );
}
