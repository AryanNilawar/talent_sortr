const mongoose = require("mongoose");

const ResumeSchema = new mongoose.Schema({
    candidateName: { type: String, required: true },
    email: { type: String },        // Add this
    contact: { type: String },
    consultantName: { type: String },
    skills: [{ type: String, required: true }],
    experience: { type: Number, required: true },
    salary: { type: Number },
    noticePeriod: { type: String, required: true },
    status: { type: String },       // optional
    comments: { type: String },
    location: { type: String },
    priority: { type: String },
    fileUrl: { type: String, required: true },
    uploadedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Resume", ResumeSchema);
