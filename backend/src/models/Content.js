const mongoose = require('mongoose');

const STATUSES = ['draft', 'submitted', 'published', 'rejected'];

const contentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    body: {
      type: String,
      required: [true, 'Body is required'],
      minlength: [10, 'Body must be at least 10 characters'],
    },
    status: {
      type: String,
      enum: STATUSES,
      default: 'draft',
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    rejectionReason: {
      type: String,
      default: null,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Prevent editing published content at the model level
contentSchema.pre('save', function (next) {
  if (!this.isNew && this.status === 'published') {
    const modifiedPaths = this.modifiedPaths();
    const allowedModifications = ['status', 'reviewedBy', 'publishedAt', 'rejectionReason'];
    const hasDisallowedMod = modifiedPaths.some(
      (path) => !allowedModifications.includes(path)
    );
    if (hasDisallowedMod) {
      return next(new Error('Published content cannot be edited'));
    }
  }
  next();
});

module.exports = mongoose.model('Content', contentSchema);
