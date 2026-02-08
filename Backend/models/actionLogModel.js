import mongoose from 'mongoose';

const actionLogSchema = new mongoose.Schema({
    adminEmail: { type: String, required: true },
    action: { type: String, required: true }, // e.g., "Created Exam", "Deleted User"
    details: { type: String },
    timestamp: { type: Date, default: Date.now },
    ip: { type: String }
});

const ActionLog = mongoose.model('ActionLog', actionLogSchema);
export default ActionLog;
