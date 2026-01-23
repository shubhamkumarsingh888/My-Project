import { Router } from 'express';
import { authenticateToken } from '../../middleware/auth';
import { requireRole } from '../../middleware/auth';
import {
  triggerLinkedInSync,
  getSyncStatus,
  getSyncLogs,
  getLinkedInSources,
  createLinkedInSource,
  updateLinkedInSource,
  deleteLinkedInSource,
  getLinkedInStats
} from '../../controllers/linkedinAdminController';

const router = Router();

// All routes require authentication and admin role
router.use(authenticateToken);
router.use(requireRole(['admin']));

// Sync operations
router.post('/sync', triggerLinkedInSync);
router.get('/sync/:syncId', getSyncStatus);
router.get('/syncs/history', getSyncLogs);

// Source management
router.get('/sources', getLinkedInSources);
router.post('/sources', createLinkedInSource);
router.put('/sources/:id', updateLinkedInSource);
router.delete('/sources/:id', deleteLinkedInSource);

// Statistics
router.get('/stats', getLinkedInStats);

export default router;
