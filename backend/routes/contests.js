const express = require('express');
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');
const upload = require('../middleware/upload');
const {
  createContest,
  addQuestion,
  getContestDetails,
  getAllContests,
  updateContestStatus,
} = require('../controllers/contestController');

const router = express.Router();

router.post('/', auth, adminOnly, upload.single('qrCode'), createContest);
router.post('/add-question', auth, adminOnly, addQuestion);
router.get('/', getAllContests); // Public: all users can view contests
router.get('/:contestId', getContestDetails); // Public: all users can view contest details
router.patch('/:contestId/status', auth, adminOnly, updateContestStatus);

module.exports = router;
