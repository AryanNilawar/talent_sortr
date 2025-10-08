const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Resume = require("../models/Resume");
const multer = require("multer");
const { GridFsStorage } = require("multer-gridfs-storage");
const { GridFSBucket } = require("mongodb");

// MongoDB connection URL
const mongoURI = "mongodb://localhost:27017/talent_sorter"; // change if needed

// Create mongoose connection
const conn = mongoose.createConnection(mongoURI);

// Init gfs
let gfs;
let gridfsBucket;
conn.once("open", () => {
  gridfsBucket = new GridFSBucket(conn.db, { bucketName: "uploads" });
  gfs = gridfsBucket;
});

// Multer GridFS storage
const storage = new GridFsStorage({
  db: conn,
  file: (req, file) => {
    return {
      filename: `${Date.now()}-${file.originalname}`,
      bucketName: "uploads"
    };
  }
});

const upload = multer({ storage });


// ---------------- Upload Resume ----------------
router.post("/", upload.single("resumeFile"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const {
      candidateName,
      email,
      contact,
      skills,
      experience,
      noticePeriod,
      status,
      consultantName,
      comments,
      salary
    } = req.body;

    const resume = new Resume({
      candidateName,
      email,
      contact,
      skills: skills ? skills.split(",").map(s => s.trim()) : [],
      experience: Number(experience),
      noticePeriod,
      status,
      consultantName,
      comments,
      salary,
      fileId: req.file.id // GridFS file ID
    });

    await resume.save();
    res.status(201).json(resume);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// ---------------- Get All Resumes ----------------
router.get("/", async (req, res) => {
  try {
    const resumes = await Resume.find().sort({ uploadedAt: -1 });
    res.json(resumes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// ---------------- Download Resume ----------------
router.get("/download/:id", async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) return res.status(404).send("Resume not found");

    const fileId = new mongoose.Types.ObjectId(resume.fileId);

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${resume.candidateName}.pdf"`
    );

    gridfsBucket.openDownloadStream(fileId).pipe(res);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// ---------------- Update Resume ----------------
router.put("/:id", async (req, res) => {
  try {
    const updatedResume = await Resume.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!updatedResume) return res.status(404).json({ message: "Resume not found" });
    res.json(updatedResume);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// ---------------- Delete Resume ----------------
router.delete("/:id", async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) return res.status(404).json({ message: "Resume not found" });

    // Delete file from GridFS
    const fileId = new mongoose.Types.ObjectId(resume.fileId);
    gridfsBucket.delete(fileId, async (err) => {
      if (err) {
        console.error("Failed to delete file from GridFS:", err);
      }
      // Delete resume document
      await Resume.findByIdAndDelete(req.params.id);
      res.json({ message: "Resume deleted successfully" });
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
