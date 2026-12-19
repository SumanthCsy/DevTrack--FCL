// App Routes and Shared Workspace Dialogs
import { Route, Routes } from 'react-router-dom';
import { AboutRoute, Protected } from './components/layout/RouteGuards';
import { TodayRemindersPopup } from './components/reminders/TodayRemindersPopup';
import { Layout } from './components/layout/WorkspaceLayout';
import PageErrorBoundary from './components/common/PageErrorBoundary';
import { AuthPage } from './pages/AuthPage';
import { Landing } from './pages/LandingPage';
import { Dashboard } from './pages/DashboardPage';
import { Applications } from './pages/ApplicationsPage';
import { Pipeline } from './pages/PipelinePage';
import { Companies, Interviews, Recruiters, Reminders } from './pages/ResourcePages';
import { Analytics } from './pages/AnalyticsPage';
import { Documents } from './pages/DocumentsPage';
import { Settings } from './pages/SettingsPage';
import { NotFound } from './pages/NotFoundPage';

// Route table for public pages, protected pages, and shared dialogs.
export default function App() {
  return (
    <>
      {/* Public routes and protected workspace pages. */}
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/about" element={<AboutRoute />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        {[
          ['/dashboard', Dashboard],
          ['/applications', Applications],
          ['/pipeline', Pipeline],
          ['/interviews', Interviews],
          ['/reminders', Reminders],
          ['/recruiters', Recruiters],
          ['/companies', Companies],
          ['/analytics', Analytics],
          ['/documents', Documents],
          ['/settings', Settings],
        ].map(([path, Page]) => (
          <Route
            key={path}
            path={path}
            element={
              <Protected>
                <Layout>
                  <PageErrorBoundary key={path}>
                    <Page />
                  </PageErrorBoundary>
                </Layout>
              </Protected>
            }
          />
        ))}
        <Route path="*" element={<NotFound />} />
      </Routes>
      {/* Workspace-entry reminder check. */}
      <TodayRemindersPopup />
    </>
  );
}
