// Shared Add-Action Button for Workspace Pages
import { Plus } from 'lucide-react';

// Button label and icon with the shared add-action styling.
export default function ActionButton({ children, icon: Icon = Plus, className = '', ...props }) {
  const label = String(children);

  return (
    <button
      type="button"
      className={`devtrack-add-button ${className}`}
      aria-label={label}
      {...props}
    >
      <span className="devtrack-add-button__outline" />
      <Icon className="devtrack-add-button__icon" size={17} aria-hidden="true" />
      <span className="devtrack-add-button__label" aria-hidden="true">
        {label.split('').map((character, index) => (
          <span key={`${character}-${index}`} style={{ '--letter-index': index }}>
            {character === ' ' ? '\u00a0' : character}
          </span>
        ))}
      </span>
    </button>
  );
}
