export function createResourceController(Model) {
  return {
    async list(req, res) {
      const items = await Model.find({ userId: req.user.id }).sort({ createdAt: -1 });
      res.json({ items });
    },
    async create(req, res) {
      const item = await Model.create({ ...req.body, userId: req.user.id });
      res.status(201).json({ item });
    },
    async get(req, res) {
      const item = await Model.findOne({ _id: req.params.id, userId: req.user.id });
      if (!item) return res.status(404).json({ message: 'Record not found' });
      res.json({ item });
    },
    async update(req, res) {
      const item = await Model.findOneAndUpdate(
        { _id: req.params.id, userId: req.user.id },
        req.body,
        { new: true, runValidators: true },
      );
      if (!item) return res.status(404).json({ message: 'Record not found' });
      res.json({ item });
    },
    async remove(req, res) {
      const item = await Model.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
      if (!item) return res.status(404).json({ message: 'Record not found' });
      res.json({ message: 'Record deleted' });
    },
  };
}
