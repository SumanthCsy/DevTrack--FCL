// Authentication middleware for API requests.
import jwt from 'jsonwebtoken';

// Session token validation and request user assignment.
export function protect(req, res, next) {
  const token = req.cookies?.devtrack_token || req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ message: 'Not authorized' });

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired session' });
  }
}
