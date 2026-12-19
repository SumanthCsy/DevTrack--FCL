// Accessible transition animation after a successful login.
export default function LoginSuccessAnimation() {
  return (
    <div className="login-success-animation" role="status" aria-live="polite">
      <span className="login-success-animation__announcement">
        Login successful. Opening your workspace.
      </span>
      <div className="login-success-animation__clouds" aria-hidden="true">
        <span className="login-success-animation__cloud login-success-animation__cloud--one" />
        <span className="login-success-animation__cloud login-success-animation__cloud--two" />
        <span className="login-success-animation__cloud login-success-animation__cloud--three" />
        <span className="login-success-animation__cloud login-success-animation__cloud--four" />
        <span className="login-success-animation__cloud login-success-animation__cloud--five" />
      </div>
      <div className="login-success-animation__speeder" aria-hidden="true">
        <span className="login-success-animation__engine">
          <span />
          <span />
          <span />
          <span />
        </span>
        <div className="login-success-animation__base">
          <span />
          <div className="login-success-animation__face" />
        </div>
      </div>
      <div className="login-success-animation__longfazers" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}
