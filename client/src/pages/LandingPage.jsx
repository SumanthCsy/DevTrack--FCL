// Public Landing Page and Feature Overview
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BriefcaseBusiness, CalendarDays, BellRing, Users, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import LandingHeroCard from '../components/common/LandingHeroCard';
import MorphMetricCard from '../components/common/MorphMetricCard';
import brandIcon from '../assets/images/devtrack_logo_icon.png';

// Landing page introduction and feature navigation.
export function Landing() {
  const { user, loading } = useAuth();
  // Landing feature names, descriptions, and destinations.
  const features = [
    {
      id: 'feature-applications',
      path: '/applications',
      icon: BriefcaseBusiness,
      title: 'Applications at a glance',
      description:
        'Track each role from saved to selected, with company details and notes together.',
    },
    {
      id: 'feature-interviews',
      path: '/interviews',
      icon: CalendarDays,
      title: 'Interview-ready',
      description:
        'Keep interview dates, rounds, meeting links, and preparation notes close at hand.',
    },
    {
      id: 'feature-contacts',
      path: '/companies',
      icon: Users,
      title: 'People and companies',
      description: 'Remember who you spoke with and the organizations behind each opportunity.',
    },
    {
      id: 'feature-reminders',
      path: '/reminders',
      icon: BellRing,
      title: 'Follow up on time',
      description: 'Set reminders for the next action so promising conversations do not go quiet.',
    },
  ];
  return (
    <div className="landing">
      {/* Landing Navigation and Account Links */}
      <nav className="landing-nav">
        <Link to="/" className="brand">
          <div className="brand-mark">
            <img src={brandIcon} alt="" />
          </div>
          <strong>DevTrack</strong>
        </Link>
        <div>
          <Link to="/about" className="landing-about-link">
            About us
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
      <main>
        {/* Hero Introduction and Workspace Preview */}
        <section className="hero">
          <motion.div
            className="hero-copy"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span className="eyebrow">A CALMER WAY TO RUN YOUR JOB SEARCH</span>
            <h1>
              Make every application a step <em>forward.</em>
            </h1>
            <p>
              Keep roles, interviews, recruiter contacts, and reminders in one workspace—so you
              always know where things stand and what to do next.
            </p>
            <div className="hero-actions">
              <Link to={user ? '/dashboard' : '/register'} className="primary hero-button">
                {user ? 'Open your workspace' : 'Build your workspace'} <Plus size={18} />
              </Link>
              <a href="#features" className="hero-secondary">
                See how it works
              </a>
            </div>
            <span className="hero-note">A focused toolkit for your next opportunity.</span>
          </motion.div>
          <motion.div
            className="hero-showcase"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <LandingHeroCard />
          </motion.div>
        </section>
        {/* Product Features and Workspace Links */}
        <section className="landing-features" id="features">
          <div className="landing-features__heading">
            <span className="eyebrow">YOUR SEARCH, IN ONE PLACE</span>
            <h2>Less juggling. More forward motion.</h2>
            <p>
              DevTrack brings the details of an active job search together, giving every opportunity
              a clear next step.
            </p>
          </div>
          <div className="landing-features__grid">
            {features.map(({ id, path, icon: Icon, title, description }) => (
              <article className="landing-feature-card" id={id} key={id}>
                <div className="landing-feature-card__icon">
                  <Icon size={25} />
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
                <Link
                  to={user ? path : '/register'}
                  className="landing-feature-card__link"
                  onClick={(event) => loading && event.preventDefault()}
                  aria-disabled={loading}
                >
                  Explore this feature <span aria-hidden="true">→</span>
                </Link>
                <div className="landing-feature-card__bubble" aria-hidden="true" />
              </article>
            ))}
          </div>
          {/* Feature Section Call to Action */}
          <div className="landing-features__footer">
            <div>
              <span className="eyebrow">ONE CLEAR VIEW</span>
              <h2>Keep your momentum, not another spreadsheet.</h2>
              <p>
                Bring your next role, next conversation, and next reminder into a workspace that is
                easy to return to.
              </p>
              <Link to={user ? '/dashboard' : '/register'} className="primary">
                {user ? 'Open your workspace' : 'Get started with DevTrack'} <Plus size={17} />
              </Link>
            </div>
            <MorphMetricCard label="One workspace" value="All" />
          </div>
        </section>
      </main>
      {/* Developer Credit and About Page Link */}
      <footer className="landing-footer">
        <Link to="/" className="landing-footer__brand">
          <img src={brandIcon} alt="" />
          <span>DevTrack</span>
        </Link>
        <p>© {new Date().getFullYear()} DevTrack</p>
        <p>
          Built by <Link to="/about">Sumanth Csy</Link>
          <span aria-hidden="true"> · </span>
          Full Stack Developer
        </p>
      </footer>
    </div>
  );
}
