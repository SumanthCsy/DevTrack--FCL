/*
From Uiverse.io by reglobby - https://uiverse.io/reglobby/slimy-parrot-21
MIT License, Copyright (c) reglobby (murphyy)
*/

// Shared sign-in and profile action button.
export default function AuthProfileButton({
  children,
  disabled = false,
  type = 'submit',
  icon: Icon,
  className = '',
  onClick,
}) {
  return (
    <button
      className={`auth-profile-button ${className}`.trim()}
      type={type}
      disabled={disabled}
      onClick={onClick}
    >
      <span className="auth-profile-button__inner">
        {Icon ? (
          <Icon aria-hidden="true" className="auth-profile-button__icon" />
        ) : (
          <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path d="m15.626 11.769a6 6 0 1 0-7.252 0A9.008 9.008 0 0 0 3 20a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 9.008 9.008 0 0 0-5.374-8.231ZM8 7a4 4 0 1 1 4 4 4 4 0 0 1-4-4Zm10 14H6a1 1 0 0 1-1-1 7 7 0 0 1 14 0 1 1 0 0 1-1 1Z" />
          </svg>
        )}
        <span>{children}</span>
      </span>
    </button>
  );
}
