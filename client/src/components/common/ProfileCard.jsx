import { Mail, ExternalLink, MapPin, Phone } from 'lucide-react';

// User Profile Summary Card
/* From Uiverse.io by Smit-Prajapati - https://uiverse.io/Smit-Prajapati/stupid-bullfrog-39
MIT License, Copyright (c) Smit-Prajapati (Smit Prajapati) */

// Profile photo, professional details, and contact shortcuts.
export default function ProfileCard({
  name,
  email,
  jobTitle,
  bio,
  phone,
  location,
  profileImage,
  previewImage,
  onEdit,
}) {
  // Initials fallback for accounts without a profile photo.
  const initials =
    name
      ?.split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'DT';

  return (
    <article className="uiverse-profile-card">
      {/* Profile photo, email shortcut, and expandable details. */}
      <a
        className="uiverse-profile-card__mail"
        aria-label={`Email ${name}`}
        href={email ? `mailto:${email}` : undefined}
      >
        <Mail size={21} />
      </a>
      <div className="uiverse-profile-card__avatar" aria-label={name}>
        {previewImage || profileImage ? (
          <img src={previewImage || profileImage} alt={`${name || 'User'} profile`} />
        ) : (
          <span>{initials}</span>
        )}
      </div>
      <div className="uiverse-profile-card__bottom">
        <span className="uiverse-profile-card__collapsed-name">{name || 'DevTrack User'}</span>
        <div className="uiverse-profile-card__content">
          <strong>{name || 'DevTrack User'}</strong>
          {jobTitle && <small className="uiverse-profile-card__role">{jobTitle}</small>}
          {bio && <small className="uiverse-profile-card__bio">{bio}</small>}
          {location && (
            <small className="uiverse-profile-card__location">
              <MapPin size={13} /> {location}
            </small>
          )}
        </div>
        <div className="uiverse-profile-card__footer">
          <div className="uiverse-profile-card__contacts">
            {email && (
              <a href={`mailto:${email}`} aria-label={`Email ${name}`}>
                <Mail size={15} />
              </a>
            )}
            {phone && (
              <a href={`tel:${phone}`} aria-label={`Call ${name}`}>
                <Phone size={15} />
              </a>
            )}
            <span className="uiverse-profile-card__email">{email}</span>
          </div>
          <button type="button" onClick={onEdit}>
            Edit profile <ExternalLink size={13} />
          </button>
        </div>
      </div>
    </article>
  );
}
