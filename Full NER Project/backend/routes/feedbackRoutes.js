const express = require('express');
const router = express.Router();
const {
    submitFeedback,
    getMyFeedback,
    getAllFeedback,
    getFeedbackCount,
    reviewFeedback,
    deleteFeedback
} = require('../controllers/feedbackController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// User routes
router.post('/',       submitFeedback);   // submit correction
router.get('/my',     getMyFeedback);     // own history

// Admin-only routes
router.get('/count',  authorize('admin', 'super_admin'), getFeedbackCount);
router.get('/',       authorize('admin', 'super_admin'), getAllFeedback);
router.put('/:id/review', authorize('admin', 'super_admin'), reviewFeedback);
router.delete('/:id', authorize('admin', 'super_admin'), deleteFeedback);

module.exports = router;
