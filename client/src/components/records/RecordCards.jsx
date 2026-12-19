// Shared Record Search, Summary, and Detail Cards
import { useState } from 'react';
import { Eye, Pencil } from 'lucide-react';
import { Card } from '../common/Card';
import AuthProfileButton from '../common/AuthProfileButton';
import Modal from '../common/Modal';

// Search match across saved record fields.
export function recordMatchesSearch(record, search) {
  const query = search.trim().toLocaleLowerCase();
  return !query || JSON.stringify(record).toLocaleLowerCase().includes(query);
}

// Record title selection and fallbacks.
export function recordTitle(item) {
  return item.jobTitle || item.round || item.title || item.name || item.company || 'Saved details';
}

// Record summary from linked or contact details.
export function recordSummary(item) {
  const linkedApplication =
    item.applicationId && typeof item.applicationId === 'object'
      ? [item.applicationId.company, item.applicationId.jobTitle].filter(Boolean).join(' · ')
      : '';
  return (
    linkedApplication ||
    item.company ||
    item.location ||
    item.email ||
    item.description ||
    'Open the card to view saved details.'
  );
}

// Saved fields included in the detail view.
export function getRecordDetails(item) {
  const excluded = new Set(['_id', '__v', 'userId', 'createdAt', 'updatedAt', 'statusHistory']);
  return Object.entries(item)
    .filter(([key, value]) => !excluded.has(key) && value != null && value !== '')
    .map(([key, value]) => [
      key.replace(/([A-Z])/g, ' $1').replace(/^./, (letter) => letter.toUpperCase()),
      formatDetailValue(key, value),
    ])
    .filter(([, value]) => value);
}

// Date, link, list, and nested value formatting.
export function formatDetailValue(key, value) {
  if (value == null || value === '') return '';
  if (key === 'applicationId' && typeof value === 'object') {
    return [value.company, value.jobTitle].filter(Boolean).join(' · ') || 'Linked application';
  }
  if (key === 'recruiter' && typeof value === 'object') {
    return Object.entries(value)
      .filter(([, entry]) => entry)
      .map(([name, entry]) => `${name}: ${entry}`)
      .join(' · ');
  }
  if (Array.isArray(value)) {
    return value
      .map((entry) => (typeof entry === 'object' ? entry.status : entry))
      .filter(Boolean)
      .join(', ');
  }
  if (typeof value === 'object')
    return Object.entries(value)
      .filter(([, entry]) => entry)
      .map(([name, entry]) => `${name}: ${entry}`)
      .join(' · ');
  if (key.toLowerCase().includes('date')) {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime()))
      return date.toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: key === 'appliedDate' ? undefined : 'short',
      });
  }
  return String(value);
}

// Compact record card with a link to full details.
export function RecordFlipCard({ item, kind, delay = 0, onOpen }) {
  const status = item.status || item.result;

  return (
    <Card
      className="record-list-card"
      delay={delay}
      interactive
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onOpen();
        }
      }}
    >
      {/* Record type, current status, title, and summary. */}
      <div className="record-card-summary">
        <div className="record-flip-heading">
          <span className="record-flip-kind">{kind}</span>
          {status && <span className={`status ${status.toLowerCase()}`}>{status}</span>}
        </div>
        <h3>{recordTitle(item)}</h3>
        <p>{recordSummary(item)}</p>
        <span className="record-card-view">
          Click here to view details <span aria-hidden="true">→</span>
        </span>
      </div>
    </Card>
  );
}

// Two-sided detail dialog with summary, saved fields, and actions.
export function RecordDetailCard({ item, kind, onClose, onEdit, onDelete, onStatusChange }) {
  const [flipped, setFlipped] = useState(false);
  if (!item) return null;

  const details = getRecordDetails(item);

  return (
    <Modal open title={`${kind} details`} onClose={onClose} className="record-detail-modal">
      <div className={`record-modal-flip${flipped ? ' is-flipped' : ''}`}>
        <div className="record-modal-inner">
          {/* Front face with a short summary and details button. */}
          <section
            className="record-modal-face record-modal-front"
            aria-hidden={flipped}
            inert={flipped}
          >
            <div className="record-detail-summary">
              <span className="record-detail-eyebrow">{kind} · SAVED RECORD</span>
              <h3>{recordTitle(item)}</h3>
              <p>{recordSummary(item)}</p>
            </div>
            <AuthProfileButton
              type="button"
              icon={Eye}
              className="record-detail-auth-button record-modal-view"
              onClick={() => setFlipped(true)}
            >
              View details
            </AuthProfileButton>
          </section>
          {/* Back face with saved fields and record actions. */}
          <section
            className="record-modal-face record-modal-back"
            aria-hidden={!flipped}
            inert={!flipped}
          >
            <div className="record-detail-grid">
              {details.map(([label, value]) => (
                <div className="record-detail" key={label}>
                  <span>{label}</span>
                  <b>{value}</b>
                </div>
              ))}
              {!details.length && (
                <p className="empty-inline">No additional details have been saved.</p>
              )}
            </div>
            {onStatusChange && item.status && (
              <label className="record-modal-status">
                Application status
                <select
                  className={`status-select ${item.status.toLowerCase()}`}
                  aria-label={`Status for ${item.jobTitle}`}
                  value={item.status}
                  onChange={(event) => onStatusChange(item._id, event.target.value)}
                >
                  {[
                    'Saved',
                    'Applied',
                    'Assessment',
                    'Interview',
                    'Selected',
                    'Rejected',
                    'Withdrawn',
                  ].map((value) => (
                    <option key={value}>{value}</option>
                  ))}
                </select>
              </label>
            )}
            <div className="record-detail-actions">
              <button type="button" className="ghost" onClick={() => setFlipped(false)}>
                Back to summary
              </button>
              {onEdit && (
                <AuthProfileButton
                  type="button"
                  icon={Pencil}
                  className="record-detail-auth-button"
                  onClick={() => {
                    onClose();
                    onEdit();
                  }}
                >
                  Edit details
                </AuthProfileButton>
              )}
              {onDelete && (
                <button
                  type="button"
                  className="record-modal-delete"
                  onClick={() => {
                    onClose();
                    onDelete();
                  }}
                >
                  Delete
                </button>
              )}
            </div>
          </section>
        </div>
      </div>
    </Modal>
  );
}
