// Application Pipeline by Hiring Stage
import { useEffect, useState } from 'react';
import api from '../services/api';
import { Card } from '../components/common/Card';
import SearchToolbar from '../components/common/SearchToolbar';
import { PageHeader } from '../components/common/PageHeader';
import { recordMatchesSearch } from '../components/records/RecordCards';

// Application stages, search, and status updates.
export function Pipeline() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  // Application pipeline data loading.
  useEffect(() => {
    api
      .get('/applications?limit=50')
      .then(({ data }) => setItems(data.applications))
      .catch((err) =>
        setError(err.response?.data?.message || 'Could not load the application pipeline.'),
      );
  }, []);
  const statuses = [
    'Saved',
    'Applied',
    'Assessment',
    'Interview',
    'Selected',
    'Rejected',
    'Withdrawn',
  ];
  const matchingItems = items.filter((item) => recordMatchesSearch(item, search));
  // Application status update request.
  async function move(id, status) {
    setError('');
    try {
      await api.patch(`/applications/${id}/status`, { status });
      setItems((current) => current.map((item) => (item._id === id ? { ...item, status } : item)));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update the application stage.');
    }
  }
  return (
    <div>
      {/* Pipeline Page Header */}
      <PageHeader title="Application pipeline" subtitle="A quick view of every stage." />
      <SearchToolbar value={search} onChange={setSearch} placeholder="Search company or role" />
      <p className="pipeline-mobile-hint">
        Scroll down on mobile to view every stage and application.
      </p>
      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}
      {search && !matchingItems.length && (
        <div className="empty-inline" role="status">
          No applications match “{search}”.
        </div>
      )}
      {/* Application Cards by Hiring Stage */}
      <div className="kanban">
        {statuses.map((status) => (
          <div className="kanban-column" key={status}>
            <div className="kanban-title">
              <b className={`status-label ${status.toLowerCase()}`}>{status}</b>
              <span>{matchingItems.filter((item) => item.status === status).length}</span>
            </div>
            {matchingItems
              .filter((item) => item.status === status)
              .map((item) => (
                <Card key={item._id} className="kanban-card" interactive>
                  <h3>{item.company}</h3>
                  <p>{item.jobTitle}</p>
                  <select
                    className={`status-select ${item.status.toLowerCase()}`}
                    value={item.status}
                    onChange={(e) => move(item._id, e.target.value)}
                  >
                    {statuses.map((s) => (
                      <option className={`status-option ${s.toLowerCase()}`} key={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </Card>
              ))}
          </div>
        ))}
      </div>
    </div>
  );
}
