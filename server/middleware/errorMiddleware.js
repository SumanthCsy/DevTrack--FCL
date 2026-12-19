// API route and request error responses.
// Unknown API route response.
export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
}

// Multer, validation, and general API error responses.
export function errorHandler(err, req, res, next) {
  console.error(err);
  if (err.name === 'MulterError') {
    const isDocumentUpload = req.originalUrl.startsWith('/api/documents');
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? isDocumentUpload
          ? 'Documents must be 15 MB or smaller.'
          : 'Profile photo must be 5 MB or smaller.'
        : err.message;
    return res.status(400).json({ message });
  }
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: Object.values(err.errors)[0].message });
  }
  res.status(err.statusCode || 500).json({ message: err.message || 'Server error' });
}
