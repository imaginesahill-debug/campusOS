const express = require('express');
const {
    submitAnswer,
    executeCodeSubmission,
    getSubmissions,
    calculateLeaderboard,
    executeCodeDirect,
    updateSubmission,
    finalizeManualRanking,
  } = require('../controllers/submissionController');

const router = express.Router();

router.post('/', submitAnswer);
router.post('/execute', executeCodeSubmission);
router.post('/execute-direct', executeCodeDirect);
router.get('/', getSubmissions);
router.get('/:contestId/leaderboard', calculateLeaderboard);
router.patch('/:id', updateSubmission);
router.post('/:contestId/finalize-ranking', finalizeManualRanking);

module.exports = router;
