/* From Uiverse.io by NK2552003 - https://uiverse.io/NK2552003/silly-moth-73
MIT License, Copyright (c) NK2552003 (Nitish) */
// Application Status Chart
import { Link } from 'react-router-dom';

// Application stages shown in the chart.
const statuses = [
  ['Saved', 'Saved'],
  ['Applied', 'Applied'],
  ['Assessment', 'Assess'],
  ['Interview', 'Interview'],
  ['Selected', 'Selected'],
  ['Rejected', 'Reject'],
  ['Withdrawn', 'Withdrawn'],
];

// Application stage counts with a compact bar chart.
export default function ApplicationStatusCard({ counts, total }) {
  const maxCount = Math.max(...statuses.map(([status]) => counts[status] || 0), 1);
  const average = (total / statuses.length).toFixed(1);
  const activeCount =
    (counts.Saved || 0) +
    (counts.Applied || 0) +
    (counts.Assessment || 0) +
    (counts.Interview || 0);

  return (
    <article className="devtrack-status-card">
      {/* Chart title, analytics link, and total application count. */}
      <header className="devtrack-status-card__header">
        <span className="devtrack-status-card__title">Application status</span>
        <Link className="devtrack-status-card__stats-link" to="/analytics">
          Full stats →
        </Link>
      </header>

      <div className="devtrack-status-card__range">
        <span className="devtrack-status-card__range-value">{total}</span>
        <span className="devtrack-status-card__range-unit">applications</span>
      </div>
      <div className="devtrack-status-card__date-range">Current pipeline · by status</div>

      {/* Application stage counts displayed as chart bars. */}
      <div
        className="devtrack-status-card__chart-container"
        role="img"
        aria-label={`Application status: ${statuses.map(([status]) => `${status} ${counts[status] || 0}`).join(', ')}`}
      >
        <div className="devtrack-status-card__avg-line" />
        <div className="devtrack-status-card__avg-label">Avg. {average}</div>
        <div className="devtrack-status-card__chart">
          {statuses.map(([status, label]) => {
            const count = counts[status] || 0;
            const height = count ? Math.max(12, (count / maxCount) * 52) : 5;
            return (
              <div
                className="devtrack-status-card__bar-wrapper"
                key={status}
                title={`${status}: ${count}`}
              >
                <div className="devtrack-status-card__bar-container">
                  <span
                    className="devtrack-status-card__bar-count"
                    style={{ '--bar-height': `${height}px` }}
                  >
                    {count}
                  </span>
                  <div className="devtrack-status-card__bar" style={{ height: `${height}px` }} />
                </div>
                <span className="devtrack-status-card__label">{label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active and selected application totals. */}
      <div className="devtrack-status-card__readings">
        <div className="devtrack-status-card__reading">
          <span className="devtrack-status-card__reading-label">Active applications</span>
          <span className="devtrack-status-card__reading-value">{activeCount}</span>
        </div>
        <div className="devtrack-status-card__reading">
          <span className="devtrack-status-card__reading-label">Selected</span>
          <span className="devtrack-status-card__reading-value">{counts.Selected || 0}</span>
        </div>
      </div>
    </article>
  );
}
