// Landing-Page Workspace Preview
import { Link } from 'react-router-dom';
import { ArrowDown, BriefcaseBusiness, CalendarDays, Users } from 'lucide-react';
import brandIcon from '../../assets/images/devtrack_logo_icon.png';

// DevTrack workspace preview with feature navigation links.
export default function LandingHeroCard() {
  return (
    <div className="devtrack-hero-card-parent">
      <article className="devtrack-hero-card">
        {/* Brand icon and animated background shapes. */}
        <div className="devtrack-hero-card__logo" aria-hidden="true">
          <span className="devtrack-hero-card__circle devtrack-hero-card__circle--1" />
          <span className="devtrack-hero-card__circle devtrack-hero-card__circle--2" />
          <span className="devtrack-hero-card__circle devtrack-hero-card__circle--3" />
          <span className="devtrack-hero-card__circle devtrack-hero-card__circle--4" />
          <span className="devtrack-hero-card__circle devtrack-hero-card__circle--5">
            <img src={brandIcon} alt="" />
          </span>
        </div>
        <div className="devtrack-hero-card__glass" />
        {/* Product name and short value statement. */}
        <div className="devtrack-hero-card__content">
          <span className="devtrack-hero-card__title">DEVTRACK</span>
          <span className="devtrack-hero-card__text">
            A clearer view of every application and next step.
          </span>
        </div>
        {/* Links to the feature section and key workspace areas. */}
        <div className="devtrack-hero-card__bottom">
          <div className="devtrack-hero-card__features" aria-label="Workspace features">
            <Link
              to="#feature-applications"
              className="devtrack-hero-card__feature"
              aria-label="Applications"
            >
              <BriefcaseBusiness size={15} />
            </Link>
            <Link
              to="#feature-interviews"
              className="devtrack-hero-card__feature"
              aria-label="Interviews"
            >
              <CalendarDays size={15} />
            </Link>
            <Link
              to="#feature-contacts"
              className="devtrack-hero-card__feature"
              aria-label="Recruiter contacts"
            >
              <Users size={15} />
            </Link>
          </div>
          <Link to="#features" className="devtrack-hero-card__more">
            Explore <ArrowDown size={14} />
          </Link>
        </div>
      </article>
    </div>
  );
}
