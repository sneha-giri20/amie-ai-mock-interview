const InterviewBehavior = require('../models/InterviewBehavior');
const Interview = require('../models/Interview');
const { processMetrics } = require('../services/behaviorAnalysisService');

const saveReport = async (req, res, next) => {
  try {
    const { interviewId, metrics } = req.body;

    if (!interviewId || !metrics) {
      res.status(400);
      throw new Error('interviewId and metrics are required');
    }

    const interview = await Interview.findById(interviewId);
    if (!interview || interview.userId.toString() !== req.user._id.toString()) {
      res.status(404);
      throw new Error('Interview not found or unauthorized');
    }

    const report = processMetrics(metrics);

    const behaviorDoc = await InterviewBehavior.findOneAndUpdate(
      { interviewId },
      {
        interviewId,
        userId: req.user._id,
        ...report,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.status(201).json(behaviorDoc);
  } catch (error) {
    next(error);
  }
};

const getReport = async (req, res, next) => {
  try {
    const { interviewId } = req.params;

    const report = await InterviewBehavior.findOne({
      interviewId,
      userId: req.user._id,
    });

    if (!report) {
      return res.status(200).json(null);
    }

    res.json(report);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  saveReport,
  getReport,
};
