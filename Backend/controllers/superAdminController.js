
import ActionLog from '../models/actionLogModel.js';
import SystemSettings from '../models/systemSettingsModel.js';
import Exam from '../models/examModel.js';
import User from '../models/userModel.js';

// Get Admin Logs
export const getAdminLogs = async (req, res) => {
    try {
        const logs = await ActionLog.find().sort({ timestamp: -1 }).limit(100);
        res.status(200).json(logs);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching logs', error: error.message });
    }
};

// Log Admin Action
export const logAdminAction = async (adminEmail, action, details) => {
    try {
        await ActionLog.create({ adminEmail, action, details });
    } catch (error) {
        console.error('Error logging action:', error);
    }
};

// Get System Settings
export const getSystemSettings = async (req, res) => {
    try {
        let settings = await SystemSettings.findOne();
        if (!settings) {
            settings = await SystemSettings.create({});
        }
        res.status(200).json(settings);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching settings', error: error.message });
    }
};

// Update System Settings (Toggle Maintenance Mode)
export const updateSystemSettings = async (req, res) => {
    try {
        const { maintenanceMode, allowUserSignup, systemName, updatedBy } = req.body;

        let settings = await SystemSettings.findOne();
        if (!settings) settings = new SystemSettings();

        if (maintenanceMode !== undefined) settings.maintenanceMode = maintenanceMode;
        if (allowUserSignup !== undefined) settings.allowUserSignup = allowUserSignup;
        if (systemName) settings.systemName = systemName;
        if (updatedBy) settings.updatedBy = updatedBy;

        await settings.save();

        // Log action
        await logAdminAction(updatedBy || 'Unknown', 'Updated System Settings', `Maintenance: ${maintenanceMode}, User Signup: ${allowUserSignup}`);

        res.status(200).json({ message: 'Settings updated successfully', settings });
    } catch (error) {
        res.status(500).json({ message: 'Error updating settings', error: error.message });
    }
};

// Approve Exam
export const approveExam = async (req, res) => {
    try {
        const { id } = req.params;
        const { approvedBy } = req.body; // Admin email

        const exam = await Exam.findByIdAndUpdate(id, { isApproved: true }, { new: true });

        if (!exam) return res.status(404).json({ message: 'Exam not found' });

        await logAdminAction(approvedBy, 'Approved Exam', `Exam ID: ${id}`);

        res.status(200).json({ message: 'Exam approved successfully', exam });
    } catch (error) {
        res.status(500).json({ message: 'Error approving exam', error: error.message });
    }
};

// Backup Data (Simulation)
export const performBackup = async (req, res) => {
    try {
        // Here you would implement real backup logic (e.g., mongodump)
        await logAdminAction(req.body.adminEmail || 'Unknown', 'Backup Performed', 'Full system backup');

        // Simulate backup
        setTimeout(() => {
            res.status(200).json({ message: 'Backup completed successfully (Simulated)', timestamp: new Date() });
        }, 1000);
    } catch (error) {
        res.status(500).json({ message: 'Error performing backup', error: error.message });
    }
};

// Mock Restore
export const performRestore = async (req, res) => {
    // Dangerous operation
    res.status(200).json({ message: 'Restore simulated successfully' });
};
