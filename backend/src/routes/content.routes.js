const express = require('express');
const { body } = require('express-validator');
const {
  createContent,
  getMyContent,
  updateContent,
  submitContent,
  deleteContent,
  getAllContent,
  publishContent,
  rejectContent,
  getContentById,
} = require('../controllers/content.controller');
const { protect, restrictTo } = require('../middleware/auth.middleware');

const router = express.Router();

// All routes require authentication
router.use(protect);

// Content validation
const contentValidation = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ min: 3 }).withMessage('Title must be at least 3 characters'),
  body('body').trim().notEmpty().withMessage('Body is required').isLength({ min: 10 }).withMessage('Body must be at least 10 characters'),
];

// ─── AUTHOR ROUTES ────────────────────────────────────────────────────────────
router.post('/', restrictTo('author'), contentValidation, createContent);
router.get('/my', restrictTo('author'), getMyContent);
router.put('/:id', restrictTo('author'), contentValidation, updateContent);
router.put('/:id/submit', restrictTo('author'), submitContent);
router.delete('/:id', restrictTo('author'), deleteContent);

// ─── EDITOR ROUTES ────────────────────────────────────────────────────────────
router.get('/all', restrictTo('editor'), getAllContent);
router.put('/:id/publish', restrictTo('editor'), publishContent);
router.put('/:id/reject', restrictTo('editor'), rejectContent);

// ─── SHARED ROUTES ────────────────────────────────────────────────────────────
router.get('/:id', getContentById);

module.exports = router;
