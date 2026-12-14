type Style = "classic" | "reader" | "scholar" | "graduate" | "coder" | "runner";

export default function ClaudePixel({ style }: { style: Style }) {
  const glasses = style === "scholar" || style === "coder";
  return (
    <svg className="claude-pixel" data-style={style} aria-hidden="true" viewBox="0 0 24 18" shapeRendering="crispEdges">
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
    </svg>
  );
}
