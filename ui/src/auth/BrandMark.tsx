export function SoundCloudMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 72 36" fill="#ff630f" className="sc-mark">
      <path d="M36 5a17 17 0 0 1 27 13A9 9 0 1 1 62 36H36Z" />
      {[9, 16, 19, 18, 25, 29, 28, 25, 31].map((height, i) => (
        <rect key={i} rx="1.35" x={i * 3.9 + 0.5} y={36 - height} width="2.7" height={height} />
      ))}
    </svg>
  );
}
export function BrandMark() {
  return (
    <h1 className="au-brand">
      <SoundCloudMark />
      SoundCloud
    </h1>
  );
}
