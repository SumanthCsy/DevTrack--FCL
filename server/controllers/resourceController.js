// User-scoped CRUD controller for supporting resource models.
export function createResourceController(Model) {
  return {
    // User-owned record list with linked application details.
    async list(req, res) {
      let query = Model.find({ userId: req.user.id });
      if (Model.schema.path('applicationId'))
        query = query.populate('applicationId', 'company jobTitle');
      const items = await query.sort({ createdAt: -1 });
      res.json({ items });
    },
    // New user-owned resource record.
    async create(req, res) {
      const item = await Model.create({ ...req.body, userId: req.user.id });
      res.status(201).json({ item });
    },
    // Single user-owned resource record lookup.
    async get(req, res) {
      const item = await Model.findOne({ _id: req.params.id, userId: req.user.id });
      if (!item) return res.status(404).json({ message: 'Record not found' });
      res.json({ item });
    },
    // Validated updates to a user-owned resource record.
    async update(req, res) {
      const updates = { ...req.body };
      delete updates._id;
      delete updates.__v;
      delete updates.userId;
      delete updates.createdAt;
      delete updates.updatedAt;
      const item = await Model.findOneAndUpdate(
        { _id: req.params.id, userId: req.user.id },
        updates,
        { new: true, runValidators: true },
      );
      if (!item) return res.status(404).json({ message: 'Record not found' });
      res.json({ item });
    },
    // User-owned resource record deletion.
    async remove(req, res) {
      const item = await Model.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
      if (!item) return res.status(404).json({ message: 'Record not found' });
      res.json({ message: 'Record deleted' });
    },
  };
}
