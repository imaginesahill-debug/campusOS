const Registration = require('../models/Registration');
const Contest = require('../models/Contest');
const { uploadToCloudinary } = require('../utils/cloudinary');
const { sendApprovalEmail, sendRejectionEmail } = require('../utils/email');

const registerForContest = async (req, res) => {
  try {
    const { contestId } = req.body;
    let { name, email, college, phone } = req.body;

    // If authenticated, prefer user info from token
    if (req.user && req.user.userId) {
      const user = await require('../models/User').findById(req.user.userId).select('name email');
      if (user) {
        name = user.name;
        email = user.email;
      }
    }

    if (!contestId || !name || !email || !college || !phone) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const contest = await Contest.findById(contestId);
    if (!contest) {
      return res.status(404).json({ error: 'Contest not found' });
    }

    // Check if already registered
    const existingRegistration = await Registration.findOne({ contestId, email });
    if (existingRegistration) {
      return res.status(400).json({ error: 'Already registered for this contest' });
    }

    let paymentProof = null;
    if (contest.isPaid && req.file) {
      const uploadedFile = await uploadToCloudinary(req.file.buffer, 'campusOS/receipts');
      paymentProof = uploadedFile.secure_url;
    }

    const registration = new Registration({
      contestId,
      name,
      email,
      college,
      phone,
      paymentProof,
      status: 'pending',
    });

    await registration.save();

    res.status(201).json({
      message: 'Registration submitted successfully. Awaiting admin approval.',
      registration,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getRegistrations = async (req, res) => {
  try {
    const { contestId, status } = req.query;

    const filter = {};
    if (contestId) filter.contestId = contestId;
    if (status) filter.status = status;

    const registrations = await Registration.find(filter)
      .populate('contestId', 'title')
      .sort({ appliedAt: -1 });

    res.json(registrations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const approveRegistration = async (req, res) => {
  try {
    const { registrationId } = req.params;
    const { reason } = req.body; // Optional approval message

    const registration = await Registration.findById(registrationId);
    if (!registration) {
      return res.status(404).json({ error: 'Registration not found' });
    }

    registration.status = 'approved';
    registration.approvedBy = req.user.userId;
    registration.approvedAt = new Date();
    await registration.save();

    const contest = await Contest.findById(registration.contestId);
    await sendApprovalEmail(registration.email, contest.title, registration.name);

    res.json({
      message: 'Registration approved',
      registration,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const rejectRegistration = async (req, res) => {
  try {
    const { registrationId } = req.params;
    const { reason } = req.body;

    if (!reason) {
      return res.status(400).json({ error: 'Rejection reason is required' });
    }

    const registration = await Registration.findById(registrationId);
    if (!registration) {
      return res.status(404).json({ error: 'Registration not found' });
    }

    registration.status = 'rejected';
    registration.rejectionReason = reason;
    registration.approvedBy = req.user.userId;
    await registration.save();

    const contest = await Contest.findById(registration.contestId);
    await sendRejectionEmail(registration.email, contest.title, registration.name, reason);

    res.json({
      message: 'Registration rejected',
      registration,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getRegistrationStatus = async (req, res) => {
  try {
    const { contestId, email } = req.query;

    const registration = await Registration.findOne({ contestId, email });
    if (!registration) {
      return res.status(404).json({ error: 'Registration not found' });
    }

    res.json({
      status: registration.status,
      registration,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  registerForContest,
  getRegistrations,
  approveRegistration,
  rejectRegistration,
  getRegistrationStatus,
};
