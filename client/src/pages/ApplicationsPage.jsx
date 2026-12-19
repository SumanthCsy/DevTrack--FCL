// Application List, Filters, and Create/Edit Actions
import { useEffect, useState } from 'react';
import { BriefcaseBusiness } from 'lucide-react';
import api from '../services/api';
import CreateFlowCard from '../components/common/CreateFlowCard';
import ConfirmationDialog from '../components/common/ConfirmationDialog';
import ActionButton from '../components/common/ActionButton';
import SubmitButton from '../components/common/SubmitButton';
import SearchToolbar from '../components/common/SearchToolbar';
import { PageHeader } from '../components/common/PageHeader';
import { RecordDetailCard, RecordFlipCard } from '../components/records/RecordCards';
import wait from '../utils/wait';

// Application list, search, and record management.
export function Applications() {
  const [items, setItems] = useState([]);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saveState, setSaveState] = useState('idle');
  const [saveError, setSaveError] = useState('');
  const [form, setForm] = useState({
    company: '',
    jobTitle: '',
    location: '',
    workMode: 'Remote',
    employmentType: 'Full-time',
    status: 'Saved',
    appliedDate: new Date().toISOString().slice(0, 10),
    notes: '',
    jobUrl: '',
  });

  // Application list loading with search and status filters.
  async function load(query = search, selectedStatus = status, isCurrent = () => true) {
    if (isCurrent()) setLoadError('');
    try {
      const { data } = await api.get('/applications', {
        params: { search: query, status: selectedStatus },
      });
      if (isCurrent()) setItems(data.applications);
    } catch (err) {
      if (isCurrent()) setLoadError(err.response?.data?.message || 'Could not load applications.');
    }
  }
  // Application list refresh on filter changes.
  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => load(search, status, () => active), 180);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [search, status]);

  // Application create and update submission.
  async function save(event) {
    event.preventDefault();
    if (saveState === 'saving' || saveState === 'success') return;
    setSaveState('saving');
    setSaveError('');
    try {
      if (editing && editing !== 'new') await api.put(`/applications/${editing}`, form);
      else await api.post('/applications', form);
      await load();
      setSaveState('success');
      await wait(1400);
      setEditing(null);
      setSaveState('idle');
      setForm({
        company: '',
        jobTitle: '',
        location: '',
        workMode: 'Remote',
        employmentType: 'Full-time',
        status: 'Saved',
        appliedDate: new Date().toISOString().slice(0, 10),
        notes: '',
        jobUrl: '',
      });
    } catch (err) {
      setSaveState('idle');
      setSaveError(err.response?.data?.message || 'Could not save application.');
    }
  }

  // Existing application edit-form setup.
  function edit(item) {
    setEditing(item._id);
    setForm({
      company: item.company,
      jobTitle: item.jobTitle,
      location: item.location || '',
      workMode: item.workMode || 'Remote',
      employmentType: item.employmentType || 'Full-time',
      status: item.status,
      appliedDate: item.appliedDate?.slice(0, 10) || '',
      notes: item.notes || '',
      jobUrl: item.jobUrl || '',
    });
  }

  // Application deletion and list refresh.
  async function remove() {
    await api.delete(`/applications/${deleteTarget._id}`);
    await load();
  }

  // Application status updates.
  async function updateStatus(id, value) {
    setActionError('');
    try {
      await api.patch(`/applications/${id}/status`, { status: value });
      await load();
      return true;
    } catch (err) {
      setActionError(err.response?.data?.message || 'Could not update application status.');
      return false;
    }
  }

  return (
    <div>
      {/* Applications Page Header and New-Record Action */}
      <PageHeader
        title="Applications"
        subtitle="Every opportunity, from saved to selected."
        action={<ActionButton onClick={() => setEditing('new')}>Add application</ActionButton>}
      />
      {/* Application Search and Status Filters */}
      <SearchToolbar
        value={search}
        onChange={setSearch}
        placeholder="Search company, role, or location"
      >
        <select
          aria-label="Filter by application status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All statuses</option>
          {['Saved', 'Applied', 'Assessment', 'Interview', 'Selected', 'Rejected', 'Withdrawn'].map(
            (s) => (
              <option className={`status-option ${s.toLowerCase()}`} key={s}>
                {s}
              </option>
            ),
          )}
        </select>
      </SearchToolbar>
      {/* Application Create and Edit Form */}
      <CreateFlowCard
        open={Boolean(editing)}
        title={editing === 'new' ? 'Ready to track a new opportunity?' : 'Update your application'}
        description={
          editing === 'new'
            ? 'Capture the company, role, and next step in one place. Your job search stays organized from day one.'
            : 'Keep the details current so your application timeline remains accurate.'
        }
        actionLabel={editing === 'new' ? 'Create application' : 'Edit application'}
        onClose={() => setEditing(null)}
      >
        <form className="create-flow-form" onSubmit={save}>
          <div className="create-flow-form-heading">
            <h2>{editing === 'new' ? 'Application details' : 'Edit application'}</h2>
            <p>Fields marked required need to be completed.</p>
          </div>
          <div className="form-grid">
            <label>
              Company name
              <input
                placeholder="e.g. Northstar Labs"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                required
              />
            </label>
            <label>
              Job title
              <input
                placeholder="e.g. Full Stack Developer"
                value={form.jobTitle}
                onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
                required
              />
            </label>
            <label>
              Location
              <input
                placeholder="City or remote"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </label>
            <label>
              Job posting URL
              <input
                type="url"
                placeholder="https://"
                value={form.jobUrl}
                onChange={(e) => setForm({ ...form, jobUrl: e.target.value })}
              />
            </label>
            <label>
              Work mode
              <select
                value={form.workMode}
                onChange={(e) => setForm({ ...form, workMode: e.target.value })}
              >
                <option>Remote</option>
                <option>Hybrid</option>
                <option>On-site</option>
              </select>
            </label>
            <label>
              Status
              <select
                className={`status-select ${form.status.toLowerCase()}`}
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                {[
                  'Saved',
                  'Applied',
                  'Assessment',
                  'Interview',
                  'Selected',
                  'Rejected',
                  'Withdrawn',
                ].map((s) => (
                  <option className={`status-option ${s.toLowerCase()}`} key={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Application date
              <input
                type="date"
                value={form.appliedDate}
                onChange={(e) => setForm({ ...form, appliedDate: e.target.value })}
              />
            </label>
            <label className="form-span">
              Notes
              <textarea
                placeholder="Add a note about this opportunity"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </label>
          </div>
          {saveError && <div className="error">{saveError}</div>}
          <div className="modal-actions">
            <button
              type="button"
              className="ghost"
              onClick={() => setEditing(null)}
              disabled={saveState === 'saving'}
            >
              Cancel
            </button>
            <SubmitButton
              state={saveState}
              successLabel="Saved"
              className="devtrack-submit-button--compact"
            >
              {editing === 'new' ? 'Save application' : 'Update application'}
            </SubmitButton>
          </div>
        </form>
      </CreateFlowCard>
      {actionError && (
        <div className="error" role="alert">
          {actionError}
        </div>
      )}
      {loadError && (
        <div className="error" role="alert">
          {loadError}
        </div>
      )}
      {/* Matching Application Cards */}
      <div className="application-list">
        {items.map((item, index) => (
          <RecordFlipCard
            key={item._id}
            item={item}
            kind="Application"
            delay={index * 0.035}
            onOpen={() => setSelectedRecord(item)}
          />
        ))}
      </div>
      {!items.length && !loadError && (
        <div className="empty glass">
          <BriefcaseBusiness size={28} />
          <h2>No applications found</h2>
          <p>Add an opportunity or adjust your filters.</p>
        </div>
      )}
      {/* Selected Application Details */}
      <RecordDetailCard
        key={selectedRecord?._id}
        item={selectedRecord}
        kind="Application"
        onClose={() => setSelectedRecord(null)}
        onEdit={() => edit(selectedRecord)}
        onDelete={() => setDeleteTarget(selectedRecord)}
        onStatusChange={async (id, value) => {
          if (await updateStatus(id, value)) {
            setSelectedRecord((current) =>
              current?._id === id ? { ...current, status: value } : current,
            );
          }
        }}
      />
      {/* Application Delete Confirmation */}
      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        title="Delete application?"
        description={`This will permanently delete ${deleteTarget?.jobTitle || 'this application'} at ${deleteTarget?.company || 'this company'}. This action cannot be undone.`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={remove}
      />
    </div>
  );
}
