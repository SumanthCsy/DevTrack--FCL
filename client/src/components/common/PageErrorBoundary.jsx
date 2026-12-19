// Page-level error capture and fallback content.
import { Component } from 'react';

export default class PageErrorBoundary extends Component {
  state = { hasError: false };

  // Fallback state after a child component error.
  static getDerivedStateFromError() {
    return { hasError: true };
  }

  // Render error logging with component details.
  componentDidCatch(error, info) {
    console.error('Workspace page failed to render.', error, info);
  }

  // Page content or render-error fallback.
  render() {
    if (this.state.hasError) {
      return (
        <div className="page-render-error" role="alert">
          {/* Render-Error Message and Reload Action */}
          <h1>This page could not be displayed.</h1>
          <p>
            Reload the page to try again. If the problem continues, check the browser console for
            details.
          </p>
          <button type="button" className="primary" onClick={() => window.location.reload()}>
            Reload page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
