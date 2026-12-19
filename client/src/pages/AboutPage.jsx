/*
From Uiverse.io by Praashoo7 - https://uiverse.io/Praashoo7/silent-rabbit-57
MIT License, Copyright (c) Praashoo7 (Prashant)
*/
// About Page and Developer Profile
import { Globe } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import brandIcon from '../assets/images/devtrack_logo_icon.png';
import developerIllustration from '../assets/images/Developer.svg';

// Developer profile destinations.
const developerLinks = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/sumanthcherla' },
  { label: 'GitHub', href: 'https://github.com/SumanthCsy' },
  { label: 'Portfolio', href: 'https://sumanthcsy.netlify.app' },
];

// Developer profile link icons.
function DeveloperSocialIcon({ label }) {
  if (label === 'LinkedIn') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.35V9h3.414v1.561h.049c.476-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286ZM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124ZM7.119 20.452H3.555V9h3.564v11.452ZM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003Z" />
      </svg>
    );
  }
  if (label === 'GitHub') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.14.68-3.8-1.33-3.8-1.33-.5-1.3-1.25-1.64-1.25-1.64-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1 .1.35 2.73 2.83 2.82.08-.72.39-1.21.7-1.49-2.51-.29-5.15-1.26-5.15-5.6 0-1.24.44-2.25 1.16-3.04-.12-.29-.5-1.44.11-3 0 0 .95-.3 3.1 1.16a10.7 10.7 0 0 1 5.64 0c2.16-1.46 3.1-1.16 3.1-1.16.62 1.56.23 2.71.12 3 .72.79 1.15 1.8 1.15 3.04 0 4.35-2.65 5.3-5.17 5.59.4.35.75 1.02.75 2.06v3.05c0 .3.2.65.78.54A11.25 11.25 0 0 0 12 .75Z" />
      </svg>
    );
  }
  return <Globe size={22} strokeWidth={2} aria-hidden="true" />;
}

// About page content and developer profile.
export default function AboutPage({ embedded = false }) {
  const { user, loading } = useAuth();

  return (
    <main className={`about-page${embedded ? ' about-page--embedded' : ''}`}>
      {/* Public About Page Navigation */}
      {!embedded && (
        <nav className="landing-nav about-page-nav">
          <Link to="/" className="brand">
            <div className="brand-mark">
              <img src={brandIcon} alt="" />
            </div>
            <strong>DevTrack</strong>
          </Link>
          <div>
            <Link to="/" className="landing-about-link">
              Home
            </Link>
            {loading ? (
              <span className="landing-auth-loading">Checking session…</span>
            ) : user ? (
              <Link to="/dashboard" className="primary">
                Open dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="ghost">
                  Sign in
                </Link>
                <Link to="/register" className="primary">
                  Sign up
                </Link>
              </>
            )}
          </div>
        </nav>
      )}

      {/* About DevTrack and Its Purpose */}
      <section className="about-intro">
        <span className="eyebrow">ABOUT DEVTRACK</span>
        <h1>
          A clearer way to move your <em>job search forward.</em>
        </h1>
        <p>
          DevTrack brings applications, interviews, recruiter contacts, companies, and reminders
          together in one workspace, so every opportunity has a place and every next step is easier
          to see.
        </p>
      </section>

      {/* Product Features Overview */}
      <section className="about-product-grid" aria-label="What DevTrack helps you do">
        <article className="about-product-card">
          <span>01</span>
          <h2>Track each opportunity</h2>
          <p>
            Keep application details and status changes organized from the first save to the final
            outcome.
          </p>
        </article>
        <article className="about-product-card">
          <span>02</span>
          <h2>Stay ready for what’s next</h2>
          <p>
            Keep interviews, preparation notes, recruiter conversations, and follow-up reminders
            close by.
          </p>
        </article>
        <article className="about-product-card">
          <span>03</span>
          <h2>See your progress</h2>
          <p>
            Connect documents to applications and use your workspace analytics to understand your
            search.
          </p>
        </article>
      </section>

      {/* Developer Introduction and Portfolio */}
      <section className="about-developer">
        <div className="about-developer-copy">
          <span className="eyebrow">ABOUT THE DEVELOPER</span>
          <h2>Built with a focus on clarity and momentum.</h2>
          <p>
            DevTrack is created by Sumanth Csy, a Full Stack Developer. Find more about his work and
            connect through the links on his profile card.
          </p>
        </div>

        <article className="about-developer-card" aria-labelledby="about-developer-name">
          <img
            src={developerIllustration}
            alt=""
            className="about-developer-card__image"
            draggable="false"
          />
          <div className="about-developer-card__heading" id="about-developer-name">
            <span className="about-developer-card__name">Sumanth Csy</span>
            <span className="about-developer-card__role">Full Stack Developer</span>
          </div>
          {/* Developer Social and Portfolio Links */}
          <nav className="about-developer-card__icons" aria-label="Developer links">
            {developerLinks.map(({ label, href }) => (
              <a
                key={label}
                href={href}
                className={`about-developer-card__social about-developer-card__social--${label.toLowerCase()}`}
                aria-label={label}
                title={label}
                target="_blank"
                rel="noreferrer"
              >
                <DeveloperSocialIcon label={label} />
              </a>
            ))}
          </nav>
        </article>
      </section>
    </main>
  );
}
