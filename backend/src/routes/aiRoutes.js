const express = require('express');
const multer = require('multer');
const { body } = require('express-validator');
const { generateQuestionsAndCreateInterview, parseJobDescription } = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validationMiddleware');

const router = express.Router();

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }
});

router.post(
  '/generate-questions',
  protect,
  [
    body('jobRole', 'Job role is required').not().isEmpty(),
    body('experienceLevel', 'Experience level is required').not().isEmpty(),
  ],
  validate,
  generateQuestionsAndCreateInterview
);

// JD parsing utility (open so candidates can upload documents to the setup form)
router.post(
  '/parse-jd',
  upload.single('jdFile'),
  parseJobDescription
);

module.exports = router;
