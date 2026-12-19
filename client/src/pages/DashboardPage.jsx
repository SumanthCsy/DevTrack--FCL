// Dashboard Overview and Recent Activity
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { BriefcaseBusiness, CalendarDays, Users, BarChart3 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader } from '../components/common/Card';
import StatCard from '../components/common/StatCard';
import ActionButton from '../components/common/ActionButton';
import Loader from '../components/common/Loader';
import ApplicationStatusCard from '../components/common/ApplicationStatusCard';
import { PageHeader } from '../components/common/PageHeader';
import { RecordDetailCard } from '../components/records/RecordCards';

// Job-search summary and recent workspace activity.
export function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [selectedRecordKind, setSelectedRecordKind] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);
  // Dashboard data loading and retry handling.
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api
      .get('/dashboard/stats')
      .then(({ data: result }) => {
        if (active) setData(result);
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || 'Could not load dashboard data.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refresh]);
  if (loading)
    return (
      <div className="empty glass">
        <Loader label="Loading dashboard" />
      </div>
    );
  if (error)
    return (
      <div className="empty glass">
        <h2>Dashboard unavailable</h2>
        <p>{error}</p>
        <button className="primary" type="button" onClick={() => setRefresh((value) => value + 1)}>
          Try again
        </button>
      </div>
    );
  const cards = [
    ['Total applications', data.total, BriefcaseBusiness, 'blue'],
    ['Applied', data.counts.Applied, CalendarDays, 'violet'],
    ['In interviews', data.counts.Interview, Users, 'cyan'],
    ['Selected', data.counts.Selected, BarChart3, 'green'],
  ];
  return (
    <div>
      {/* Dashboard Greeting and New-Application Action */}
      <PageHeader
        title={user?.name ? `Good to see you, ${user.name}` : 'Good to see you'}
        subtitle="Here is the latest view of your job search."
        action={
          <ActionButton onClick={() => navigate('/applications')}>New application</ActionButton>
        }
      />
      {/* Application Summary Metrics */}
      <div className="stat-grid">
        {cards.map(([label, value, Icon, tone], i) => (
          <StatCard
            key={label}
            label={label}
            value={value}
            icon={Icon}
            tone={tone}
            delay={i * 0.06}
          />
        ))}
      </div>
      {/* Application Stages and Monthly Activity */}
      <div className="dashboard-status-grid">
        <ApplicationStatusCard counts={data.counts} total={data.total} />
        <Card className="chart-card">
          <CardHeader title="Monthly activity" />
          {data.monthly.length ? (
            <div className="month-list">
              {data.monthly.map((item) => (
                <div key={item.month}>
                  <span>{item.month}</span>
                  <b>{item.count}</b>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-inline">No application activity yet.</div>
          )}
        </Card>
      </div>
      {/* Recent Applications and Upcoming Interviews */}
      <div className="dashboard-grid">
        <Card className="list-card">
          <CardHeader title="Recent applications" />
          {data.recentApplications.length ? (
            data.recentApplications.map((item) => (
              <button
                className="list-row list-row-button"
                key={item._id}
                onClick={() => {
                  setSelectedRecord(item);
                  setSelectedRecordKind('Application');
                }}
              >
                <div className="company-dot">{item.company.charAt(0)}</div>
                <div>
                  <b>{item.company}</b>
                  <small>{item.jobTitle}</small>
                </div>
                <span className={`status ${item.status.toLowerCase()}`}>{item.status}</span>
              </button>
            ))
          ) : (
            <div className="empty-inline">No applications yet.</div>
          )}
        </Card>
        <Card className="list-card">
          <CardHeader title="Upcoming interviews" />
          {data.interviews.length ? (
            data.interviews.map((item) => (
              <button
                className="list-row list-row-button"
                key={item._id}
                onClick={() => {
                  setSelectedRecord(item);
                  setSelectedRecordKind('Interview');
                }}
              >
                <CalendarDaysIcon date={item.interviewDate} />
                <div>
                  <b>{item.applicationId?.company || 'Interview'}</b>
                  <small>{item.round}</small>
                </div>
              </button>
            ))
          ) : (
            <div className="empty-inline">No interviews scheduled.</div>
          )}
        </Card>
      </div>
      {/* Selected Record Details */}
      <RecordDetailCard
        key={selectedRecord?._id}
        item={selectedRecord}
        kind={selectedRecordKind}
        onClose={() => setSelectedRecord(null)}
      />
    </div>
  );
}

// Compact month-and-day display for interview dates.
export function CalendarDaysIcon({ date }) {
  const value = new Date(date);
  return (
    <div className="date-chip">
      <small>{value.toLocaleString('en', { month: 'short' })}</small>
      <b>{value.getDate()}</b>
    </div>
  );
}
