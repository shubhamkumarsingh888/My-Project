import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

export interface AuthRequest extends Request {
  user?: any;
}

/**
 * Middleware to check if user is admin
 * Should be used after authenticateToken middleware
 */
export const isAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    if (req.user.role !== 'admin') {
      logger.warn('Unauthorized admin access attempt', {
        userId: req.user._id,
        role: req.user.role,
        path: req.path,
      });

      return res.status(403).json({
        success: false,
        message: 'Admin access required',
      });
    }

    next();
  } catch (error) {
    logger.error('Error in isAdmin middleware:', { error });
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

export default isAdmin;
