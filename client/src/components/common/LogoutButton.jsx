// Shared Sign-Out Action for Workspace Navigation
import { LogOut } from 'lucide-react';

// Sign-out button used in workspace navigation.
export default function LogoutButton({ onClick }) {
  return (
    <button className="devtrack-logout-button" type="button" onClick={onClick}>
      <span className="devtrack-logout-button__icon">
        <LogOut size={18} />
      </span>
      <span className="devtrack-logout-button__label">Log out</span>
    </button>
  );
}
