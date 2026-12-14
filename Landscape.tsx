import { useId } from "react";

const skies: Record<string, string> = {
  Syllabus: "#d1e3ce", Flashcards: "#e8bd83", Practice: "var(--champagne)",
  "Cheat sheet": "#bdd7bd", Resources: "#e7c68e", Account: "#cbdccd",
};

export function Landscape({ section }: { section: string }) {
  const id = useId();
  const balloon = section === "Flashcards";
  const summit = section === "Practice";
  const lake = section === "Cheat sheet";
  return (
    <svg aria-hidden="true" className="landscape" viewBox="0 0 560 140" preserveAspectRatio="xMaxYMax slice">
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={skies[section]} />
          <stop offset="1" stopColor="var(--parchment)" />
        </linearGradient>
        <path id={id+"pine"} d="M0 0l-6 19 3-1-7 14 5-2-9 17 12-2v7h4v-7l12 2-9-17 5 2-7-14 3 1Z"/>
      </defs>
      <rect width="560" height="140" fill={`url(#${id})`} className="sky"/>
      <circle cx={balloon ? 305 : 403} cy="54" r="33" fill="var(--ivory)"/>
      <g className="stars" fill="var(--parchment)">
        {[120,184,212,277,342,372,433,492,517].map((x,i)=><path key={x} transform={`translate(${x} ${12+i*23%47})`} d="M0-4 1-1 4 0 1 1 0 4-1 1-4 0-1-1Z"/>)}
      </g>
      <path fill="var(--ivory)" opacity=".52" d="M140 57q10-8 27-6 23-27 47-5 19-3 29 5l43 6ZM418 45q24-6 38-5 24-20 40-2l42 7Z"/>
      <path fill="var(--ridge)" d="M0 102 123 67 183 83 271 48 307 66 336 55 410 85 493 49 560 70V140H0Z"/>
      <path fill="var(--hill)" d="M0 109 162 83 211 88 294 68 411 98 504 65 560 72V140H0Z"/>
      {summit && <g><path fill="#436761" d="m172 112 78-32 78-51 67 46 87 40Z"/><path fill="var(--ivory)" d="m278 62 50-33 40 28-34-12-10 12-6-8Z"/><path stroke="var(--deep-forest)" d="M328 30V9"/><path fill="#cc5937" d="M329 9l24 5-24 5Z"/></g>}
      <path fill="var(--lake)" d="M0 98H560V140H0Z"/>
      <path stroke="var(--ivory)" opacity=".72" strokeWidth="2" d="M376 101h46m-33 5h46m-66 6h43m-25 8h15m-136-12h33m-60 10h11m52 9h38"/>
      {lake && <g><path fill="var(--ivory)" d="M356 106V50l-33 56Zm4-43v43h20Z"/><path fill="#994831" d="M319 109h65l-9 6h-48Z"/></g>}
      {balloon && <g className="airship"><path fill="#bc5031" d="M413 65C403 53 392 46 392 32a26 24 0 0 1 52 0c0 14-11 21-21 33Z"/><path fill="var(--champagne)" d="M418 8q-28 16-2 57h4q26-41-2-57"/><path fill="#683a24" d="M412 68h12l-2 8h-8Z"/></g>}
      <path stroke="var(--birds)" fill="none" strokeWidth="2" strokeLinecap="round" d="M234 30q6 0 9 5 2-6 9-8m8 13q4 0 7 4 3-5 7-5m-67 1q6 0 8 4 2-5 6-6"/>
      <g fill="var(--wood)">
        <path d="M0 78Q180 80 310 140H0ZM345 140Q428 112 478 104T560 68V140Z"/>
        {[104,151,180,198,216,233,449,464,486,508,526,543,558].map((x,i)=>
          <use key={x} href={"#"+id+"pine"} transform={`translate(${x} ${x>440 ? 118-(x-440)*.29 : 102+(x-160)*.21}) scale(${.43+(i*7%5)*.13+(x>500?.7:0)}) translate(0 -50)`}/>)}
      </g>
      {section === "Resources" && <g><path fill="#a85839" d="M177 101V78l23-16 23 16v26Z"/><path fill="#ffdf94" d="M185 84h10v10h-10Zm19 0h10v10h-10Z"/><path stroke="#203f34" strokeWidth="6" fill="none" d="m171 81 29-21 29 21"/></g>}
    </svg>
  );
}
