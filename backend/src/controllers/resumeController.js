const { extractPdfText, isPdfFile } = require('../utils/pdfExtractor');
const Resume = require('../models/Resume');
const { analyzeResume } = require('../services/aiService');

const cleanResumeFeedback = (feedbacks = []) => {
  return feedbacks.filter((fb) => {
    const text = `${fb.category || ''} ${fb.comment || ''}`.toLowerCase();
    if (text.includes('summary') || text.includes('objective')) return false;
    if (text.includes('overlap') || text.includes('internship timeline') || text.includes('training timeline') || text.includes('education dates')) return false;
    if (text.includes('stray character') || text.includes('use of symbols') || text.includes('symbol') || text.includes('glyph') || (text.includes('formatting') && text.includes('readability'))) return false;
    return true;
  });
};

const uploadAndAnalyze = async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400);
      throw new Error('No resume file uploaded');
    }

    if (!isPdfFile(req.file)) {
      res.status(400);
      throw new Error('Only PDF files are supported for resume analysis');
    }

    const resumeText = await extractPdfText(req.file.buffer);

    if (!resumeText || resumeText.trim().length === 0) {
      res.status(400);
      throw new Error('No readable text found in the PDF. It may be an image-based scan.');
    }

    const analysis = await analyzeResume(resumeText);
    const cleanedFeedback = cleanResumeFeedback(analysis.feedback);
    const scoreBonus = (analysis.feedback.length - cleanedFeedback.length) * 4;
    const finalScore = Math.min(100, Math.max(analysis.score, analysis.score + scoreBonus));

    const resumeDoc = await Resume.create({
      userId: req.user._id,
      originalFileName: req.file.originalname,
      resumeText: '',
      score: finalScore,
      skills: analysis.skills,
      feedback: cleanedFeedback,
    });

    res.status(201).json(resumeDoc);
  } catch (error) {
    next(error);
  }
};

const getLatestResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({ userId: req.user._id }).sort({ createdAt: -1 });

    if (!resume) {
      return res.status(200).json(null);
    }

    res.json(resume);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadAndAnalyze,
  getLatestResume,
};
