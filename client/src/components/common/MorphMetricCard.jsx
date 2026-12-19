// Landing-Page Metric Card
import { useId } from 'react';

// Decorative metric label and value with a unique SVG filter.
export default function MorphMetricCard({ label = 'One workspace', value = 'All' }) {
  const filterId = `devtrack-morph-${useId().replaceAll(':', '')}`;

  return (
    <div
      className="devtrack-morph-card"
      style={{ filter: `url(#${filterId})` }}
      role="img"
      aria-label={`${label}: ${value}`}
    >
      <div className="devtrack-morph-card__blob devtrack-morph-card__blob--one" />
      <div className="devtrack-morph-card__blob devtrack-morph-card__blob--two" />
      <div className="devtrack-morph-card__blob devtrack-morph-card__blob--three" />
      <div className="devtrack-morph-card__content">
        <span className="devtrack-morph-card__value">{value}</span>
        <span className="devtrack-morph-card__label">{label}</span>
      </div>
      <svg className="devtrack-morph-card__filter" aria-hidden="true">
        <defs>
          <filter id={filterId}>
            <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"
              result="goo"
            />
            <feBlend in="SourceGraphic" in2="goo" />
          </filter>
        </defs>
      </svg>
    </div>
  );
}
