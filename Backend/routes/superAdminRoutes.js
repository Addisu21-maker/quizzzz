
import express from 'express';
import {
    getAdminLogs,
    getSystemSettings,
    updateSystemSettings,
    approveExam,
    performBackup,
    performRestore
} from '../controllers/superAdminController.js';

const router = express.Router();

// Get recent admin logs
router.get('/logs', getAdminLogs);

// Get system settings
router.get('/settings', getSystemSettings);

// Update system settings (Change Maintenance Mode)
router.patch('/settings/update', updateSystemSettings);

// Approve Exam
router.patch('/approve-exam/:id', approveExam);

// Backup System
router.post('/backup', performBackup);

// Restore System
router.post('/restore', performRestore);

// Manage Admins (Use existing admin routes)

export default router;
