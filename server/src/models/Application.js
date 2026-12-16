const mongoose = require('mongoose');
const { STATUSES, WORK_MODES, PRIORITIES } = require('../constants');

// One entry per status change, so the user can see how an application progressed.
const statusChangeSchema = new mongoose.Schema(
  {
    status: { type: String, enum: STATUSES, required: true },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    // Owner of this application. Every query filters by it, so users only see their own data.
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    company: {
      type: String,
      required: [true, 'Company is required'],
      trim: true,
      maxlength: [100, 'Company can be at most 100 characters'],
    },
    role: {
      type: String,
      required: [true, 'Role is required'],
      trim: true,
      maxlength: [100, 'Role can be at most 100 characters'],
    },
    status: {
      type: String,
      enum: { values: STATUSES, message: '{VALUE} is not a valid status' },
      default: 'Applied',
    },
    workMode: {
      type: String,
      enum: { values: WORK_MODES, message: '{VALUE} is not a valid work mode' },
      default: 'On-site',
    },
    priority: {
      type: String,
      enum: { values: PRIORITIES, message: '{VALUE} is not a valid priority' },
      default: 'Medium',
    },
    location: { type: String, trim: true, maxlength: 100, default: '' },
    stipend: { type: Number, min: [0, 'Stipend cannot be negative'], default: null }, // per month, INR
    jobLink: { type: String, trim: true, maxlength: 500, default: '' },
    deadline: { type: Date, default: null }, // next important date: apply-by or assessment due
    appliedOn: { type: Date, default: null },
    notes: { type: String, trim: true, maxlength: [1000, 'Notes can be at most 1000 characters'], default: '' },
    statusHistory: { type: [statusChangeSchema], default: [] },
  },
  { timestamps: true }
);

// Speeds up the dashboard query "this user's applications with a deadline soon".
applicationSchema.index({ user: 1, deadline: 1 });

applicationSchema.set('toJSON', {
  transform(doc, ret) {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Application', applicationSchema);
