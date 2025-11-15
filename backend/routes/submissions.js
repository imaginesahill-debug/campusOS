const express = require('express');
const {
  submitAnswer,
  executeCodeSubmission,
  getSubmissions,
  calculateLeaderboard,
} = require('../controllers/submissionController');

const router = express.Router();

router.post('/', submitAnswer);
router.post('/execute', executeCodeSubmission);
router.get('/', getSubmissions);
router.get('/:contestId/leaderboard', calculateLeaderboard);

module.exports = router;
