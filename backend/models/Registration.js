const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema({
  contestId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Contest',
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
  },
  college: {
    type: String,
    required: true,
  },
  phone: {
    type: String,
    required: true,
  },
  paymentProof: {
    type: String,
    default: null, // Cloudinary URL for receipt
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  rejectionReason: {
    type: String,
    default: null,
  },
  appliedAt: {
    type: Date,
    default: Date.now,
  },
  approvedAt: {
    type: Date,
    default: null,
  },
});

// Create compound index for unique registration per contest per email
registrationSchema.index({ contestId: 1, email: 1 }, { unique: true });

module.exports = mongoose.model('Registration', registrationSchema);
