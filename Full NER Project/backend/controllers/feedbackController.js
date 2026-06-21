const Feedback = require('../models/Feedback');
const nerService = require('../services/nerService');

/**
 * Safely coerce a value to an array of objects.
 * Handles: already-an-array, JSON string, or inspect()-stringified value.
 */
const safeArray = (val) => {
    if (!val) return [];
    if (Array.isArray(val)) return val;
    if (typeof val === 'string') {
        try { return JSON.parse(val); } catch { return []; }
    }
    return [];
};

// ── User: Submit a correction ─────────────────────────────────────────────
// POST /api/feedback
exports.submitFeedback = async (req, res) => {
    try {
        const {
            originalText,
            correctedTokens,
            correctedTags,
            userNote
        } = req.body;

        // Always parse through safeArray so inspect-strings don't crash Mongoose
        const originalEntities  = safeArray(req.body.originalEntities);
        const correctedEntities = safeArray(req.body.correctedEntities);

        if (!originalText) {
            return res.status(400).json({ success: false, message: 'Missing originalText' });
        }

        const fb = await Feedback.create({
            userId: req.user.id,
            originalText,
            originalEntities,
            correctedTokens:  Array.isArray(correctedTokens)  ? correctedTokens  : [],
            correctedTags:    Array.isArray(correctedTags)    ? correctedTags    : [],
            correctedEntities,
            userNote: userNote || ''
        });

        res.status(201).json({ success: true, data: fb, message: 'Feedback submitted successfully' });
    } catch (err) {
        console.error('submitFeedback error:', err);
        res.status(500).json({ success: false, message: 'Error submitting feedback', detail: err.message });
    }
};

// ── User: Get own feedback history ───────────────────────────────────────
// GET /api/feedback/my
exports.getMyFeedback = async (req, res) => {
    try {
        const items = await Feedback.find({ userId: req.user.id })
            .sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: items });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Error fetching feedback' });
    }
};

// ── Admin: Get all pending feedback (with count for badge) ────────────────
// GET /api/feedback  (admin)
exports.getAllFeedback = async (req, res) => {
    try {
        const { status, page = 1, limit = 7 } = req.query;
        const filter = status ? { status } : {};
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [items, total] = await Promise.all([
            Feedback.find(filter)
                .populate('userId', 'name email')
                .populate('reviewedBy', 'name email')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit)),
            Feedback.countDocuments(filter)
        ]);

        const pendingCount = await Feedback.countDocuments({ status: 'pending' });

        res.status(200).json({
            success: true,
            data: items,
            pendingCount,
            total,
            page: parseInt(page),
            totalPages: Math.ceil(total / parseInt(limit))
        });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Error fetching feedback' });
    }
};

// ── Admin: Get pending count only (for badge) ─────────────────────────────
// GET /api/feedback/count
exports.getFeedbackCount = async (req, res) => {
    try {
        const pendingCount = await Feedback.countDocuments({ status: 'pending' });
        res.status(200).json({ success: true, pendingCount });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Error fetching count' });
    }
};

// ── Admin: Review (approve / reject) a feedback ───────────────────────────
// PUT /api/feedback/:id/review
exports.reviewFeedback = async (req, res) => {
    try {
        const { status, adminNote, sendToTraining } = req.body;
        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid status' });
        }

        const fb = await Feedback.findById(req.params.id);
        if (!fb) return res.status(404).json({ success: false, message: 'Feedback not found' });

        fb.status = status;
        fb.adminNote = adminNote || '';
        fb.reviewedBy = req.user.id;
        fb.reviewedAt = new Date();

        // If approved AND admin wants to send to training
        if (status === 'approved' && sendToTraining) {
            try {
                await nerService.saveData({
                    text: fb.originalText,
                    tokens: fb.correctedTokens,
                    tags: fb.correctedTags
                });
                fb.sentToTraining = true;
            } catch (pyErr) {
                console.warn('reviewFeedback: Python training save failed (non-fatal):', pyErr.message);
            }
        }

        await fb.save();
        res.status(200).json({ success: true, data: fb, message: `Feedback ${status}` });
    } catch (err) {
        console.error('reviewFeedback error:', err);
        res.status(500).json({ success: false, message: 'Error reviewing feedback' });
    }
};

// ── Admin: Delete a feedback item ─────────────────────────────────────────
// DELETE /api/feedback/:id
exports.deleteFeedback = async (req, res) => {
    try {
        const fb = await Feedback.findById(req.params.id);
        if (!fb) return res.status(404).json({ success: false, message: 'Feedback not found' });
        await fb.deleteOne();
        res.status(200).json({ success: true, message: 'Feedback deleted' });
    } catch (err) {
        console.error('deleteFeedback error:', err);
        res.status(500).json({ success: false, message: 'Error deleting feedback' });
    }
};
