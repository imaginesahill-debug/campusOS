const express = require('express');
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');
const upload = require('../middleware/upload');
const {
  registerForContest,
  getRegistrations,
  approveRegistration,
  rejectRegistration,
  getRegistrationStatus,
} = require('../controllers/registrationController');

const router = express.Router();

// Public routes
// Registration requires user authentication now (only logged-in users can register)
router.post('/', auth, upload.single('paymentReceipt'), registerForContest);
router.get('/status', getRegistrationStatus);

// Admin only routes
router.get('/list/all', auth, adminOnly, getRegistrations);
router.patch('/:registrationId/approve', auth, adminOnly, approveRegistration);
router.patch('/:registrationId/reject', auth, adminOnly, rejectRegistration);

module.exports = router;
