import mongoose from "mongoose";

const examResultSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    userEmail: { type: String, required: true },
    userName: { type: String }, // Persistent name
    userSex: { type: String },  // Persistent sex
    examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam', required: true },
    score: { type: Number, required: true },
    answers: { type: mongoose.Schema.Types.Mixed, required: true },
    timeTaken: { type: Number },
    timestamp: { type: Date, default: Date.now },
});

const ExamResult = mongoose.model('ExamResult', examResultSchema);

export default ExamResult;
