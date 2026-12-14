const express = require('express');
const { body } = require('express-validator');
const multer = require('multer');
const { transcribe, evaluateVoiceAnswer } = require('../controllers/voiceController');
const { protect } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validationMiddleware');

const router = express.Router();

// Memory storage prevents disk dependency, folder-permission issues, and ENOENT errors
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB limit (Groq Whisper limit)
});

router.route('/transcribe')
  .post(protect, upload.single('audio'), transcribe);

router.route('/evaluate')
  .post(
    protect,
    [
      body('interviewId', 'Interview ID is required').not().isEmpty(),
      body('question', 'Question is required').not().isEmpty(),
      body('transcript', 'Transcript is required').not().isEmpty(),
    ],
    validate,
    evaluateVoiceAnswer
  );

module.exports = router;
