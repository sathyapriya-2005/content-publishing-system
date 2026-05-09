const { validationResult } = require('express-validator');
const Content = require('../models/Content');

// ─── AUTHOR CONTROLLERS ───────────────────────────────────────────────────────

// POST /api/content  — Create a new draft
const createContent = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { title, body } = req.body;

  try {
    const content = await Content.create({
      title,
      body,
      author: req.user._id,
      status: 'draft',
    });

    await content.populate('author', 'name email');

    res.status(201).json({ message: 'Draft created successfully.', content });
  } catch (error) {
    res.status(500).json({ message: 'Error creating content.', error: error.message });
  }
};

// GET /api/content/my  — Author views own content
const getMyContent = async (req, res) => {
  try {
    const contents = await Content.find({ author: req.user._id })
      .populate('author', 'name email')
      .populate('reviewedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({ contents });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching content.', error: error.message });
  }
};

// PUT /api/content/:id  — Author edits own draft or rejected content
const updateContent = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { title, body } = req.body;

  try {
    const content = await Content.findById(req.params.id);

    if (!content) {
      return res.status(404).json({ message: 'Content not found.' });
    }

    // Only the author can edit their own content
    if (content.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only edit your own content.' });
    }

    // ⚠ Business Rule: Published content is immutable
    if (content.status === 'published') {
      return res.status(403).json({
        message: 'Published content cannot be edited. This is a system rule.',
      });
    }

    // Only draft or rejected content can be edited
    if (!['draft', 'rejected'].includes(content.status)) {
      return res.status(403).json({
        message: `Content with status "${content.status}" cannot be edited.`,
      });
    }

    content.title = title || content.title;
    content.body = body || content.body;
    // Reset to draft if it was rejected and is being re-edited
    if (content.status === 'rejected') {
      content.status = 'draft';
      content.rejectionReason = null;
      content.reviewedBy = null;
    }

    await content.save();
    await content.populate('author', 'name email');

    res.json({ message: 'Content updated successfully.', content });
  } catch (error) {
    res.status(500).json({ message: 'Error updating content.', error: error.message });
  }
};

// PUT /api/content/:id/submit  — Author submits draft for review
const submitContent = async (req, res) => {
  try {
    const content = await Content.findById(req.params.id);

    if (!content) {
      return res.status(404).json({ message: 'Content not found.' });
    }

    if (content.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only submit your own content.' });
    }

    if (content.status !== 'draft') {
      return res.status(400).json({
        message: `Only draft content can be submitted. Current status: "${content.status}".`,
      });
    }

    content.status = 'submitted';
    await content.save();
    await content.populate('author', 'name email');

    res.json({ message: 'Content submitted for review.', content });
  } catch (error) {
    res.status(500).json({ message: 'Error submitting content.', error: error.message });
  }
};

// DELETE /api/content/:id  — Author deletes own draft
const deleteContent = async (req, res) => {
  try {
    const content = await Content.findById(req.params.id);

    if (!content) {
      return res.status(404).json({ message: 'Content not found.' });
    }

    if (content.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only delete your own content.' });
    }

    if (content.status === 'published') {
      return res.status(403).json({ message: 'Published content cannot be deleted.' });
    }

    await content.deleteOne();
    res.json({ message: 'Content deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting content.', error: error.message });
  }
};

// ─── EDITOR CONTROLLERS ───────────────────────────────────────────────────────

// GET /api/content/all  — Editor views all content
const getAllContent = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};

    const contents = await Content.find(filter)
      .populate('author', 'name email')
      .populate('reviewedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({ contents });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching content.', error: error.message });
  }
};

// PUT /api/content/:id/publish  — Editor publishes submitted content
const publishContent = async (req, res) => {
  try {
    const content = await Content.findById(req.params.id);

    if (!content) {
      return res.status(404).json({ message: 'Content not found.' });
    }

    if (content.status !== 'submitted') {
      return res.status(400).json({
        message: `Only submitted content can be published. Current status: "${content.status}".`,
      });
    }

    const updated = await Content.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          status: 'published',
          reviewedBy: req.user._id,
          publishedAt: new Date(),
        },
      },
      { new: true }
    )
      .populate('author', 'name email')
      .populate('reviewedBy', 'name email');

    res.json({ message: 'Content published successfully.', content: updated });
  } catch (error) {
    console.error('Publish error:', error);
    res.status(500).json({ message: 'Error publishing content.', error: error.message });
  }
};

// PUT /api/content/:id/reject  — Editor rejects submitted content
const rejectContent = async (req, res) => {
  const { reason } = req.body;

  try {
    const content = await Content.findById(req.params.id);

    if (!content) {
      return res.status(404).json({ message: 'Content not found.' });
    }

    if (content.status !== 'submitted') {
      return res.status(400).json({
        message: `Only submitted content can be rejected. Current status: "${content.status}".`,
      });
    }

    const updated = await Content.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          status: 'rejected',
          reviewedBy: req.user._id,
          rejectionReason: reason || 'No reason provided.',
        },
      },
      { new: true }
    )
      .populate('author', 'name email')
      .populate('reviewedBy', 'name email');

    res.json({ message: 'Content rejected.', content: updated });
  } catch (error) {
    console.error('Reject error:', error);
    res.status(500).json({ message: 'Error rejecting content.', error: error.message });
  }
};

// GET /api/content/:id  — Get single content by ID
const getContentById = async (req, res) => {
  try {
    const content = await Content.findById(req.params.id)
      .populate('author', 'name email')
      .populate('reviewedBy', 'name email');

    if (!content) {
      return res.status(404).json({ message: 'Content not found.' });
    }

    // Authors can only view their own content
    if (req.user.role === 'author' && content.author._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    res.json({ content });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching content.', error: error.message });
  }
};

module.exports = {
  createContent,
  getMyContent,
  updateContent,
  submitContent,
  deleteContent,
  getAllContent,
  publishContent,
  rejectContent,
  getContentById,
};
