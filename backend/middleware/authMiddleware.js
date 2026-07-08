import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { normalizeRole } from '../utils/authHelpers.js';

export const protect = async (req, res, next) => {
  let token;

  // Retrieve token from Authorization header or cookies
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      req.user = await User.findById(decoded.userId).select('-password');
      if (!req.user) {
        res.status(401);
        return next(new Error('Not authorized, user not found'));
      }

      req.user.role = normalizeRole(req.user.role);
      if (decoded.sessionId) {
        const activeSession = req.user.sessions?.find((session) => (
          session.sessionId === decoded.sessionId && !session.isRevoked
        ));
        if (!activeSession) {
          res.status(401);
          return next(new Error('Session expired. Please login again.'));
        }
        activeSession.lastActiveAt = new Date();
        await req.user.save({ validateBeforeSave: false });
        req.sessionId = decoded.sessionId;
      }

      next();
    } catch (error) {
      console.error(error);
      res.status(401);
      next(new Error('Not authorized, token failed'));
    }
  }

  if (!token) {
    res.status(401);
    next(new Error('Not authorized, no token'));
  }
};

// Extensible role-based authorization middleware
export const authorize = (...roles) => {
  const allowed = roles.map((role) => normalizeRole(role));
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized, user not found' });
    }
    
    if (!req.user.isActive) {
      return res.status(401).json({ message: 'Account is suspended' });
    }
    
    if (!allowed.includes(normalizeRole(req.user.role))) {
      return res.status(403).json({
        message: `User role ${req.user.role} is not authorized to access this route`,
      });
    }
    next();
  };
};
