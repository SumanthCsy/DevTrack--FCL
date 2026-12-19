// Shared CRUD Pages for Interviews, Reminders, Recruiters, and Companies
import { useEffect, useState } from 'react';
import api from '../services/api';
import CreateFlowCard from '../components/common/CreateFlowCard';
import ConfirmationDialog from '../components/common/ConfirmationDialog';
import ActionButton from '../components/common/ActionButton';
import SubmitButton from '../components/common/SubmitButton';
import SearchToolbar from '../components/common/SearchToolbar';
import { PageHeader } from '../components/common/PageHeader';
import {
  RecordDetailCard,
  RecordFlipCard,
  recordMatchesSearch,
} from '../components/records/RecordCards';
import wait from '../utils/wait';

// Shared search, form, and card layout for supporting records.
export function ResourcePage({
  title,
  subtitle,
  endpoint,
  fields,
  directForm = false,
  applicationLink = false,
}) {
  const recordKind = title === 'Companies' ? 'Company' : title.slice(0, -1);
  const [items, setItems] = useState([]);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [relatedApplications, setRelatedApplications] = useState([]);
  const [relatedLoadError, setRelatedLoadError] = useState('');
  const [itemsLoading, setItemsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [form, setForm] = useState({});
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saveState, setSaveState] = useState('idle');
  const [saveError, setSaveError] = useState('');
  const [search, setSearch] = useState('');

  // Resource record loading.
  async function load() {
    setItemsLoading(true);
    setLoadError('');
    try {
      const { data } = await api.get(`/${endpoint}`);
      if (!Array.isArray(data.items))
        throw new Error('The server returned an invalid list of records.');
      setItems(data.items);
      setLoadError('');
    } catch (err) {
      setLoadError(
        err.response?.data?.message || err.message || `Could not load ${title.toLowerCase()}.`,
      );
    } finally {
      setItemsLoading(false);
    }
  }
  // Linked application choices for resource forms.
  useEffect(() => {
    load();
    if (applicationLink) {
      setRelatedLoadError('');
      api
        .get('/applications', { params: { limit: 50 } })
        .then(({ data }) => setRelatedApplications(data.applications))
        .catch((err) =>
          setRelatedLoadError(err.response?.data?.message || 'Could not load application choices.'),
        );
    }
  }, [endpoint, applicationLink]);

  // Resource record create and update submission.
  async function save(event) {
    event.preventDefault();
    if (saveState === 'saving' || saveState === 'success') return;
    setSaveState('saving');
    setSaveError('');
    try {
      if (editing) await api.put(`/${endpoint}/${editing}`, form);
      else await api.post(`/${endpoint}`, form);
      await load();
      setSaveState('success');
      await wait(1400);
      setOpen(false);
      setEditing(null);
      setForm({});
      setSaveState('idle');
    } catch (err) {
      setSaveState('idle');
      setSaveError(err.response?.data?.message || `Could not save ${title.toLowerCase()}.`);
    }
  }

  // Existing record edit-form setup.
  function edit(item) {
    setEditing(item._id);
    setForm(
      Object.fromEntries(
        fields.map(({ name }) => [
          name,
          name === 'applicationId'
            ? item.applicationId?._id || item.applicationId || ''
            : fields.find((field) => field.name === name)?.type === 'datetime-local' && item[name]
              ? (() => {
                  const date = new Date(item[name]);
                  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
                    .toISOString()
                    .slice(0, 16);
                })()
              : (item[name] ?? ''),
        ]),
      ),
    );
    setOpen(true);
  }

  // Resource record deletion and list refresh.
  async function remove() {
    await api.delete(`/${endpoint}/${deleteTarget._id}`);
    await load();
  }

  const matchingItems = items.filter((item) => recordMatchesSearch(item, search));

  return (
    <div>
      {/* Resource Page Header and Live Search */}
      <PageHeader
        title={title}
        subtitle={subtitle}
        action={
          <ActionButton
            onClick={() => {
              setEditing(null);
              setForm({});
              setOpen(true);
            }}
          >
            Add new
          </ActionButton>
        }
      />
      {/* Resource Search Input */}
      <SearchToolbar
        value={search}
        onChange={setSearch}
        placeholder={`Search ${title.toLowerCase()}`}
      />
      {/* Resource Create and Edit Form */}
      <CreateFlowCard
        open={open}
        title={`Ready to add ${title.toLowerCase()}?`}
        description={`Add the details you want to keep track of in your ${title.toLowerCase()} workspace.`}
        actionLabel={`Create ${title.toLowerCase()}`}
        startAtForm={directForm}
        onClose={() => setOpen(false)}
      >
        <form className="create-flow-form" onSubmit={save}>
          <div className="create-flow-form-heading">
            <h2>{editing ? 'Edit details' : `New ${title.toLowerCase()}`}</h2>
            <p>Fill in the information below.</p>
          </div>
          <div className="form-grid">
            {fields.map((field) => (
              <label key={field.name} className={field.type === 'textarea' ? 'form-span' : ''}>
                {field.label}
                {field.type === 'textarea' ? (
                  <textarea
                    placeholder={field.label}
                    value={form[field.name] || ''}
                    onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
                  />
                ) : field.type === 'select' ? (
                  <select
                    value={form[field.name] || ''}
                    onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
                    required={field.required}
                  >
                    <option value="">No linked application</option>
                    {field.options(relatedApplications).map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={field.type || 'text'}
                    placeholder={field.label}
                    value={form[field.name] || ''}
                    onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
                    required={field.required}
                  />
                )}
              </label>
            ))}
          </div>
          {saveError && <div className="error">{saveError}</div>}
          {relatedLoadError && (
            <div className="error" role="alert">
              {relatedLoadError}
            </div>
          )}
          <div className="modal-actions">
            <button
              type="button"
              className="ghost"
              onClick={() => setOpen(false)}
              disabled={saveState === 'saving'}
            >
              Cancel
            </button>
            <SubmitButton
              state={saveState}
              successLabel="Saved"
              className="devtrack-submit-button--compact"
            >{`Save ${title.toLowerCase()}`}</SubmitButton>
          </div>
        </form>
      </CreateFlowCard>
      {/* Resource Loading and Error Messages */}
      {loadError && (
        <div className="error" role="alert">
          {loadError}
        </div>
      )}
      {itemsLoading ? (
        <div className="empty-inline">Loading {title.toLowerCase()}…</div>
      ) : (
        /* Matching Resource Cards */
        <div className="resource-grid">
          {matchingItems.map((item, index) => (
            <RecordFlipCard
              key={item._id}
              item={item}
              kind={recordKind}
              delay={index * 0.035}
              onOpen={() => setSelectedRecord(item)}
            />
          ))}
        </div>
      )}
      {/* Selected Resource Details */}
      <RecordDetailCard
        key={selectedRecord?._id}
        item={selectedRecord}
        kind={recordKind}
        onClose={() => setSelectedRecord(null)}
        onEdit={() => edit(selectedRecord)}
        onDelete={() => setDeleteTarget(selectedRecord)}
      />
      {/* Empty Resource List Message */}
      {!itemsLoading && !loadError && !items.length && (
        <div className="empty glass">
          <h2>Nothing here yet</h2>
          <p>Add your first record to get organized.</p>
        </div>
      )}
      {/* Empty Resource Search Results */}
      {!itemsLoading && !loadError && items.length > 0 && search && !matchingItems.length && (
        <div className="empty-inline" role="status">
          No {title.toLowerCase()} match “{search}”.
        </div>
      )}
      {/* Resource Delete Confirmation */}
      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        title="Delete this record?"
        description={`This will permanently delete ${deleteTarget?.name || deleteTarget?.title || deleteTarget?.round || 'this record'}. This action cannot be undone.`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={remove}
      />
    </div>
  );
}

// Interview resource page configuration.
export function Interviews() {
  return (
    <ResourcePage
      title="Interviews"
      subtitle="Prepare for, complete, and learn from every interview."
      endpoint="interviews"
      directForm
      applicationLink
      fields={[
        {
          name: 'applicationId',
          label: 'Related application',
          type: 'select',
          options: (applications) =>
            applications.map((item) => ({
              value: item._id,
              label: `${item.jobTitle} · ${item.company}`,
            })),
        },
        { name: 'round', label: 'Interview round', required: true },
        { name: 'interviewType', label: 'Interview type' },
        { name: 'interviewDate', label: 'Interview date', type: 'datetime-local', required: true },
        { name: 'meetingLink', label: 'Meeting link', type: 'url' },
        { name: 'interviewer', label: 'Interviewer' },
        { name: 'preparationNotes', label: 'Preparation notes', type: 'textarea' },
      ]}
    />
  );
}

// Reminder resource page configuration.
export function Reminders() {
  return (
    <ResourcePage
      title="Reminders"
      subtitle="Keep every follow-up on time."
      endpoint="reminders"
      directForm
      applicationLink
      fields={[
        {
          name: 'applicationId',
          label: 'Related application',
          type: 'select',
          options: (applications) =>
            applications.map((item) => ({
              value: item._id,
              label: `${item.jobTitle} · ${item.company}`,
            })),
        },
        { name: 'title', label: 'Reminder title', required: true },
        { name: 'reminderDate', label: 'Reminder date', type: 'datetime-local', required: true },
        { name: 'description', label: 'Description', type: 'textarea' },
      ]}
    />
  );
}

// Recruiter resource page configuration.
export function Recruiters() {
  return (
    <ResourcePage
      title="Recruiters"
      subtitle="Stay connected with the people behind opportunities."
      endpoint="recruiters"
      directForm
      fields={[
        { name: 'name', label: 'Full name', required: true },
        { name: 'email', label: 'Email', type: 'email' },
        { name: 'phone', label: 'Phone' },
        { name: 'company', label: 'Company' },
        { name: 'linkedinUrl', label: 'LinkedIn URL', type: 'url' },
        { name: 'notes', label: 'Notes', type: 'textarea' },
      ]}
    />
  );
}

// Company resource page configuration.
export function Companies() {
  return (
    <ResourcePage
      title="Companies"
      subtitle="Research and organize the organizations you target."
      endpoint="companies"
      fields={[
        { name: 'name', label: 'Company name', required: true },
        { name: 'website', label: 'Website', type: 'url' },
        { name: 'industry', label: 'Industry' },
        { name: 'location', label: 'Location' },
        { name: 'notes', label: 'Research notes', type: 'textarea' },
      ]}
    />
  );
}
