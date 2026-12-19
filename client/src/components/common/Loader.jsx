/* From Uiverse.io by sankalp_3117 - https://uiverse.io/sankalp_3117/tasty-falcon-94
MIT License, Copyright (c) sankalp_3117 (Sankalp Omar) */
// Accessible loading animation and status label.
export default function Loader({ label = 'Loading DevTrack' }) {
  return (
    <div className="devtrack-loader" role="status" aria-label={label}>
      <div className="devtrack-loader__word" aria-hidden="true">
        {'LOADING..'.split('').map((letter, index) => (
          <span
            className="devtrack-loader__letter"
            key={`${letter}-${index}`}
            style={{ '--i': index + 1 }}
          >
            {letter}
          </span>
        ))}
      </div>
      <span className="devtrack-loader__label">{label}</span>
    </div>
  );
}
