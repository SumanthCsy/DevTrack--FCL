// Workspace Navigation and Page Shell
import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard,
  BriefcaseBusiness,
  Columns3,
  CalendarDays,
  BellRing,
  Users,
  Building2,
  BarChart3,
  FileText,
  Menu,
  X,
  Home,
  Info,
  Settings as SettingsIcon,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ConfirmationDialog from '../common/ConfirmationDialog';
import LogoutButton from '../common/LogoutButton';
import brandIcon from '../../assets/images/devtrack_logo_icon.png';

// Shared workspace shell, navigation, profile access, and logout.
export function Layout({ children }) {
  const [open, setOpen] = useState(false);
  const [logoutConfirmationOpen, setLogoutConfirmationOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  return (
    <div className="app-shell">
      {/* Workspace Sidebar Navigation and Sign-Out */}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">
            <img src={brandIcon} alt="" />
          </div>
          <strong>DevTrack</strong>
          <button className="mobile-close" onClick={() => setOpen(false)}>
            <X />
          </button>
        </div>
        <nav>
          {nav.map(([path, Icon, label]) => (
            <Link
              key={path}
              to={path}
              onClick={() => setOpen(false)}
              className={location.pathname === path ? 'active' : ''}
            >
              <Icon size={18} />
              <span>{label}</span>
            </Link>
          ))}
        </nav>
        <LogoutButton onClick={() => setLogoutConfirmationOpen(true)} />
      </aside>
      {open && (
        <button
          className="sidebar-backdrop"
          onClick={() => setOpen(false)}
          aria-label="Close navigation"
        />
      )}
      <main className="main">
        {/* Workspace Title, Home Link, and Profile Shortcut */}
        <header className="topbar">
          <button className="menu" onClick={() => setOpen(true)} aria-label="Open navigation">
            <Menu />
          </button>
          <div>
            <p>Workspace</p>
            <strong>
              {location.pathname === '/dashboard'
                ? 'Overview'
                : location.pathname.slice(1).replace('-', ' ')}
            </strong>
          </div>
          <Link className="home-button" to="/" aria-label="Go to home">
            <Home size={17} />
            <span>Home</span>
          </Link>
          <Link
            className="avatar"
            to="/settings"
            aria-label="Open profile settings"
            title="Profile settings"
          >
            {user?.profileImage ? (
              <img src={user.profileImage} alt="" />
            ) : (
              <span>{user?.name?.charAt(0)?.toUpperCase()}</span>
            )}
          </Link>
        </header>
        {/* Workspace Page Content and Transition */}
        <AnimatePresence mode="wait">
          <motion.section
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            {children}
          </motion.section>
        </AnimatePresence>
      </main>
      {/* Sign-Out Confirmation Dialog */}
      <ConfirmationDialog
        open={logoutConfirmationOpen}
        title="Log out of DevTrack?"
        description="Are you sure you want to log out of your account?"
        confirmLabel="Log out"
        onCancel={() => setLogoutConfirmationOpen(false)}
        onConfirm={logout}
      />
    </div>
  );
}

const nav = [
  ['/dashboard', LayoutDashboard, 'Dashboard'],
  ['/applications', BriefcaseBusiness, 'Applications'],
  ['/pipeline', Columns3, 'Pipeline'],
  ['/interviews', CalendarDays, 'Interviews'],
  ['/reminders', BellRing, 'Reminders'],
  ['/recruiters', Users, 'Recruiters'],
  ['/companies', Building2, 'Companies'],
  ['/analytics', BarChart3, 'Analytics'],
  ['/documents', FileText, 'Documents'],
  ['/settings', SettingsIcon, 'Settings'],
  ['/about', Info, 'About DevTrack'],
];
