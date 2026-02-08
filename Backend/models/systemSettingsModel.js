import mongoose from 'mongoose';

const systemSettingsSchema = new mongoose.Schema({
    maintenanceMode: { type: Boolean, default: false },
    allowUserSignup: { type: Boolean, default: true },
    systemName: { type: String, default: 'Exam Management System' },
    updatedBy: { type: String }
});

const SystemSettings = mongoose.model('SystemSettings', systemSettingsSchema);
export default SystemSettings;
