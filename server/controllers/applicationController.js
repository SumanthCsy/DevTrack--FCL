import Application from '../models/Application.js';

// User-scoped application endpoints.
// Filtered application list with pagination and sorting.
export async function listApplications(req, res) {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Number(req.query.limit) || 12, 50);
  const filter = { userId: req.user.id, isArchived: req.query.archived === 'true' };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.workMode) filter.workMode = req.query.workMode;
  if (req.query.favorite === 'true') filter.isFavorite = true;
  const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 120) : '';
  if (search) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = ['company', 'jobTitle', 'location'].map((field) => ({
      [field]: { $regex: escapedSearch, $options: 'i' },
    }));
  }

  const sortMap = {
    newest: { appliedDate: -1 },
    oldest: { appliedDate: 1 },
    company: { company: 1 },
  };
  const [applications, total] = await Promise.all([
    Application.find(filter)
      .sort(sortMap[req.query.sort] || { createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Application.countDocuments(filter),
  ]);
  res.json({ applications, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
}

// New application creation with an initial status history entry.
export async function createApplication(req, res) {
  const application = await Application.create({
    ...req.body,
    userId: req.user.id,
    statusHistory: [{ status: req.body.status || 'Saved' }],
  });
  res.status(201).json({ application });
}

// Single application lookup within the signed-in user's records.
export async function getApplication(req, res) {
  const application = await Application.findOne({ _id: req.params.id, userId: req.user.id });
  if (!application) return res.status(404).json({ message: 'Application not found' });
  res.json({ application });
}

// Application field updates with model validation.
export async function updateApplication(req, res) {
  const application = await Application.findOne({ _id: req.params.id, userId: req.user.id });
  if (!application) return res.status(404).json({ message: 'Application not found' });
  Object.assign(application, req.body);
  await application.save();
  res.json({ application });
}

// Application deletion within the signed-in user's records.
export async function deleteApplication(req, res) {
  const application = await Application.findOneAndDelete({
    _id: req.params.id,
    userId: req.user.id,
  });
  if (!application) return res.status(404).json({ message: 'Application not found' });
  res.json({ message: 'Application deleted' });
}

// Application stage update and status history entry.
export async function updateStatus(req, res) {
  const application = await Application.findOne({ _id: req.params.id, userId: req.user.id });
  if (!application) return res.status(404).json({ message: 'Application not found' });
  if (application.status !== req.body.status) {
    application.status = req.body.status;
    application.statusHistory.push({ status: req.body.status, changedAt: new Date() });
  }
  await application.save();
  res.json({ application });
}
