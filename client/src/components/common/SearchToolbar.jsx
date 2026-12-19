// Shared Search and Filter Controls
import { Search } from 'lucide-react';

// Search field with live updates and optional filter controls.
export default function SearchToolbar({ value, onChange, placeholder, children }) {
  return (
    <form
      className="toolbar glass search-toolbar"
      role="search"
      onSubmit={(event) => event.preventDefault()}
    >
      <label className="search-toolbar__field">
        <Search size={16} aria-hidden="true" />
        <input
          type="search"
          aria-label={placeholder}
          placeholder={placeholder}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      </label>
      {children}
    </form>
  );
}
