// Protected Route and About-Page Layouts
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Loader from '../common/Loader';
import AboutPage from '../../pages/AboutPage';
import { Layout } from './WorkspaceLayout';

// Signed-in user check for protected pages.
export function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading)
    return (
      <div className="loading">
        <Loader />
      </div>
    );
  return user ? children : <Navigate to="/login" replace />;
}

// About page layout based on the user's sign-in state.
export function AboutRoute() {
  const { user, loading } = useAuth();
  if (loading)
    return (
      <div className="loading">
        <Loader />
      </div>
    );
  return user ? (
    <Layout>
      <AboutPage embedded />
    </Layout>
  ) : (
    <AboutPage />
  );
}
