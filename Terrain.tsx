import { StudyGlyph } from "./StudyIcon";

const ridge = "M-58-12C-50-47-22-55 2-48S48-31 57-9C70 23 42 52 14 55S-66 29-58-12Z";
const rings = [0.31, 0.47, 0.63, 0.8, 1, 1.22, 1.45, 1.72, 2];
const routeToTool = "M65 169C91 132 142 156 160 115";
const routeToAnswer = "M160 115C183 76 221 94 252 57";
const routeToClarification = "M160 115C206 117 211 170 270 166";
export const loopSteps = ["Decide", "Act", "Observe"] as const;
export type LoopStep = (typeof loopSteps)[number];

export default function Terrain({ step, denied }: { step: LoopStep; denied: boolean }) {
  const waypoints = [
    { x: 65, y: 169, label: "Decide", icon: "architecture", active: step === "Decide" },
    { x: 160, y: 115, label: "Act", icon: "tool", active: step === "Act" },
    { x: 252, y: 57, label: "Answer", icon: "check", active: step === "Observe" && !denied },
    { x: 270, y: 166, label: "Clarify", icon: "messages", active: step === "Observe" && denied },
  ] as const;
  const routes = [
    { path: routeToTool, travelled: step !== "Decide", blocked: false },
    { path: routeToAnswer, travelled: step === "Observe" && !denied, blocked: false },
    { path: routeToClarification, travelled: step === "Observe" && denied, blocked: true },
  ];
  return (
    <svg className="terrain" viewBox="0 0 360 252" aria-hidden="true">
      <defs>
        <pattern
          id="survey"
          width="36"
          height="36"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M18 15v6m-3-3h6"
            stroke="currentColor"
            opacity=".23"
            fill="none"
          />
        </pattern>
      </defs>
      <rect width="360" height="252" fill="url(#survey)" />
      <g fill="none" stroke="currentColor" opacity=".34">
        {["translate(52 177) rotate(12)", "translate(248 63) rotate(-22)"].map((position) => (
          <g key={position} transform={position}>
            {rings.map((scale) => (
              <path key={scale} d={ridge} transform={`scale(${scale} ${scale * .84})`} vectorEffect="non-scaling-stroke" />
            ))}
          </g>
        ))}
      </g>
      {routes.map(({ path, travelled, blocked }) => (
        <g key={path} data-blocked={blocked}>
          <path d={path} className="trail" />
          <path d={path} className="trail-progress" pathLength={1} strokeDasharray={1} strokeDashoffset={travelled ? 0 : 1} />
        </g>
      ))}
      {waypoints.map(({ x, y, label, icon, active }) => (
        <g transform={`translate(${x} ${y})`} key={label} data-active={active} data-stage={label}>
          <circle r="19" className="map-halo" />
          <circle r="13" className="map-pin" />
          <g className="map-symbol" transform="translate(-9 -9)"><StudyGlyph kind={icon} /></g>
          <text x="0" y="30" textAnchor="middle" className="map-stage">{label}</text>
        </g>
      ))}
      <g transform="translate(323 142)" fill="none" stroke="currentColor">
        <path d="M0 36V4m0 0-5 13 5-3 5 3z" />
        <text
          x="0"
          y="-2"
          textAnchor="middle"
          stroke="none"
          fill="currentColor"
          fontSize="10"
        >
          N
        </text>
      </g>
    </svg>
  );
}
