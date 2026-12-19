// Fallback for Unknown Routes
import { Link } from 'react-router-dom';

// 404 page and navigation links for unknown routes.
export function NotFound() {
  return (
    <main className="not-found-page">
      {/* 404 Illustration, Message, and Navigation */}
      <section className="not-found-card glass">
        <div className="my-custom-face-container" aria-hidden="true">
          <svg className="face" viewBox="0 0 320 380">
            <g
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="25"
            >
              <g className="face__eyes" transform="translate(0,112.5)">
                <g transform="translate(15,0)">
                  <polyline className="face__eye-lid" points="37,0 0,120 75,120" />
                  <polyline
                    className="face__pupil"
                    points="55,120 55,155"
                    strokeDasharray="35 35"
                  />
                </g>
                <g transform="translate(230,0)">
                  <polyline className="face__eye-lid" points="37,0 0,120 75,120" />
                  <polyline
                    className="face__pupil"
                    points="55,120 55,155"
                    strokeDasharray="35 35"
                  />
                </g>
              </g>
              <rect
                className="face__nose"
                x="132.5"
                y="112.5"
                width="55"
                height="155"
                rx="4"
                ry="4"
              />
              <g transform="translate(65,334)" strokeDasharray="102 102">
                <path className="face__mouth-left" d="M 0 30 C 0 30 40 0 95 0" />
                <path className="face__mouth-right" d="M 95 0 C 150 0 190 30 190 30" />
              </g>
            </g>
          </svg>
        </div>
        <div className="not-found-copy">
          <span className="not-found-code">404 · PAGE NOT FOUND</span>
          <h1>This page took a wrong turn.</h1>
          <p>
            The address may be outdated, or the page may have moved. Let’s get you back on track.
          </p>
          <div className="not-found-actions">
            <Link className="primary" to="/dashboard">
              Back to dashboard
            </Link>
            <Link className="not-found-home" to="/">
              Go to home
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
