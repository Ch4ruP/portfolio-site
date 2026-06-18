/** Shared clip-path for the convex TV bezel — scales with the element box */
export default function TvScreenClip() {
  return (
    <svg
      className="tv-screen-clip-def"
      width="0"
      height="0"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {/* Convex CRT bezel — same proportions at every size (objectBoundingBox) */}
        <clipPath id="tv-screen-clip" clipPathUnits="objectBoundingBox">
          <path d="M 0.1,0.2 Q 0.5,0 0.9,0.2 Q 1,0.5 0.9,0.8 Q 0.5,1 0.1,0.8 Q 0,0.5 0.1,0.2Z"/>
        </clipPath>
      </defs>
    </svg>
  );
}
