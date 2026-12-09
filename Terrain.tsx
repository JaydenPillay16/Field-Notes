// Isolines sampled from a smooth elevation field using marching squares.
function elevation(x: number, y: number) {
  const peak = (a: number, b: number, w: number, h: number) =>
    Math.exp(-(((x - a) / w) ** 2 + ((y - b) / h) ** 2));
  return (
    1.7 * peak(114, 116, 57, 80) +
    1.3 * peak(183, 107, 48, 46) +
    1.8 * peak(239, 55, 66, 69) +
    0.7 * peak(-8, 230, 64, 84) +
    0.09 * Math.sin(x / 17 + y / 23) +
    0.055 * Math.cos(y / 9 - x / 23)
  );
}
function contour(h: number) {
  const lines = [];
  for (let y = -6; y < 259; y += 5)
    for (let x = -6; x < 368; x += 5) {
      const pts = [
        [x, y],
        [x + 5, y],
        [x + 5, y + 5],
        [x, y + 5],
      ];
      const hits = [];
      for (let j = 0; j < 4; j++) {
        const a = pts[j],
          b = pts[(j + 1) % 4],
          u = elevation(a[0], a[1]),
          v = elevation(b[0], b[1]);
        if (u < h === v < h) continue;
        const t = (h - u) / (v - u);
        hits.push(
          (a[0] + (b[0] - a[0]) * t).toFixed(1) +
            " " +
            (a[1] + (b[1] - a[1]) * t).toFixed(1),
        );
      }
      for (let j = 1; j < hits.length; j += 2)
        lines.push("M" + hits[j - 1] + "L" + hits[j]);
    }
  return lines.join("");
}
const lines = Array.from({ length: 22 }, (_, i) => contour(0.08 + i * 0.095));
export const loopSteps = [
  ["Decide", "Claude chooses the lookup tool and supplies the order ID."],
  ["Act", "The application checks permission and runs the lookup."],
  ["Observe", "Claude reads the result and decides whether it can answer."],
] as const;

export default function Terrain({ step }: { step: number }) {
  const trailProgress = [0.025, 0.53, 1][step] ?? 0.025;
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
      <g fill="none" stroke="currentColor">
        {lines.map((d, i) => (
          <path
            d={d}
            key={i}
            strokeWidth={i % 4 === 0 ? 1.2 : 0.72}
            opacity={i % 4 === 0 ? 0.8 : 0.55}
          />
        ))}
      </g>
      <path
        d="M80 169C83 126 164 159 167 116S221 99 244 58"
        className="trail"
      />
      <path
        d="M80 169C83 126 164 159 167 116S221 99 244 58"
        className="trail-progress"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - trailProgress}
      />
      {[
        [76, 164],
        [167, 116],
        [244, 58],
      ].map(([x, y], i) => (
        <g transform={`translate(${x} ${y})`} key={i} data-active={step === i}>
          <circle r="19" className="map-halo" />
          <circle r="13" className="map-pin" />
          <text y="4" className="map-text" textAnchor="middle">
            {i + 1}
          </text>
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
