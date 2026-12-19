import { useId } from 'react';

/* Animated submit/success button adapted from the user-provided Uiverse element. */
// Animated form submission and success states.
export default function SubmitButton({
  children = 'Save',
  successLabel = 'Saved',
  state = 'idle',
  className = '',
}) {
  const filterId = useId().replace(/:/g, '');
  // Letter spans used by the button animation.
  const letters = (text, offset = 0) =>
    text.split('').map((character, index) => (
      <span key={`${character}-${index}`} style={{ '--i': index + offset }}>
        {character === ' ' ? '\u00a0' : character}
      </span>
    ));

  return (
    <button
      type="submit"
      className={`devtrack-submit-button ${state === 'saving' ? 'is-saving' : ''} ${state === 'success' ? 'is-success' : ''} ${className}`}
      disabled={state === 'saving' || state === 'success'}
      aria-busy={state === 'saving'}
      aria-live="polite"
    >
      <span className="devtrack-submit-button__outline" />
      <span className="devtrack-submit-button__state devtrack-submit-button__default">
        <span className="devtrack-submit-button__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <filter id={filterId}>
                <feDropShadow dx="0" dy="1" stdDeviation=".6" floodOpacity=".35" />
              </filter>
            </defs>
            <g filter={`url(#${filterId})`}>
              <path
                d="M14.22 21.63c-1.18 0-2.85-.83-4.17-4.8l-.72-2.16-2.16-.72C3.21 12.63 2.38 10.96 2.38 9.78c0-1.17.83-2.85 4.79-4.18l8.49-2.83c2.12-.71 3.89-.5 4.98.58 1.09 1.08 1.3 2.86.59 4.98l-2.83 8.49c-1.33 3.98-3 4.81-4.18 4.81ZM7.64 7.03c-2.78.93-3.77 2.03-3.77 2.75 0 .72.99 1.82 3.77 2.74l2.52.84c.22.07.4.25.47.47l.84 2.52c.92 2.78 2.03 3.77 2.75 3.77s1.82-.99 2.75-3.77l2.83-8.49c.51-1.54.42-2.8-.23-3.45-.65-.65-1.91-.73-3.44-.22L7.64 7.03Z"
                fill="currentColor"
              />
              <path
                d="M10.11 14.4a.75.75 0 0 1-.53-1.28l3.58-3.59a.75.75 0 1 1 1.06 1.06l-3.58 3.59a.75.75 0 0 1-.53.22Z"
                fill="currentColor"
              />
            </g>
          </svg>
        </span>
        <span className="devtrack-submit-button__letters">
          {letters(state === 'saving' ? 'Saving' : children)}
        </span>
      </span>
      <span className="devtrack-submit-button__state devtrack-submit-button__sent">
        <span className="devtrack-submit-button__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M12 22.75C6.07 22.75 1.25 17.93 1.25 12S6.07 1.25 12 1.25 22.75 6.07 22.75 12 17.93 22.75 12 22.75Zm0-20A9.25 9.25 0 1 0 12 21.25 9.25 9.25 0 0 0 12 2.75Z"
              fill="currentColor"
            />
            <path
              d="M10.58 15.58a.75.75 0 0 1-.53-.22l-2.83-2.83a.75.75 0 1 1 1.06-1.06l2.3 2.3 5.14-5.14a.75.75 0 1 1 1.06 1.06l-5.67 5.67a.75.75 0 0 1-.53.22Z"
              fill="currentColor"
            />
          </svg>
        </span>
        <span className="devtrack-submit-button__letters">{letters(successLabel, 5)}</span>
      </span>
    </button>
  );
}
