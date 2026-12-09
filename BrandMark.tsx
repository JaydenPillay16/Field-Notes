export default function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 48 48" aria-hidden="true">
      <rect className="brand-ground" width="48" height="48" rx="14" />
      <path
        className="brand-pages"
        d="M9 14c5-1 10 0 15 3 5-3 10-4 15-3v18c-5-1-10 0-15 3-5-3-10-4-15-3V14Z"
      />
      <path className="brand-fold" d="M24 17v18" />
      <path className="brand-route" pathLength="1" d="m14 25 5-3 7 5 7-7" />
      <circle className="brand-waypoint" cx="33" cy="20" r="2.5" />
    </svg>
  );
}
