// Analytics Page
import { useEffect, useState } from 'react';
import { BriefcaseBusiness, CalendarDays, Users, BarChart3 } from 'lucide-react';
import api from '../services/api';
import { Card, CardHeader } from '../components/common/Card';
import StatCard from '../components/common/StatCard';
import Loader from '../components/common/Loader';
import { PageHeader } from '../components/common/PageHeader';

// Job-search analytics data and visual summary.
export function Analytics() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);
  // Analytics data loading and retry handling.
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
        if (active) setError(err.response?.data?.message || 'Could not load analytics.');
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
        <Loader label="Loading analytics" />
      </div>
    );
  if (error)
    return (
      <div className="empty glass">
        <h2>Analytics unavailable</h2>
        <p>{error}</p>
        <button className="primary" type="button" onClick={() => setRefresh((value) => value + 1)}>
          Try again
        </button>
      </div>
    );
  const selected = data.counts.Selected || 0;
  const interview = data.counts.Interview || 0;
  const selectedRate = data.total ? Math.round((selected / data.total) * 100) : 0;
  const interviewRate = data.total ? Math.round((interview / data.total) * 100) : 0;
  return (
    <div>
      {/* Analytics Page Header */}
      <PageHeader title="Analytics" subtitle="Understand the conversion of your job search." />
      {/* Key Application and Interview Metrics */}
      <div className="stat-grid">
        <StatCard label="Selection rate" value={`${selectedRate}%`} icon={BarChart3} tone="green" />
        <StatCard
          label="Interview rate"
          value={`${interviewRate}%`}
          icon={CalendarDays}
          tone="cyan"
        />
        <StatCard
          label="Total applications"
          value={data.total}
          icon={BriefcaseBusiness}
          tone="blue"
        />
        <StatCard label="Interview-stage" value={interview} icon={Users} tone="violet" />
      </div>
      {/* Monthly Application Activity */}
      <Card className="chart-card">
        <CardHeader title="Monthly applications" />
        <div className="month-list">
          {data.monthly.map((item) => (
            <div key={item.month}>
              <span>{item.month}</span>
              <b>{item.count}</b>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
