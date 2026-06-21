const mongoose = require('mongoose');
const feedbackSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    originalText: { type: String, required: true },
    originalEntities: { type: [mongoose.Schema.Types.Mixed], default: [] },
    correctedTokens: [String],
    correctedTags: [String],
    correctedEntities: { type: [mongoose.Schema.Types.Mixed], default: [] },
    userNote: { type: String, default: '' },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
    },

    // review of admin 
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    adminNote: { type: String, default: '' },
    reviewedAt: { type: Date, default: null },

    // Sent to training once approved
    sentToTraining: { type: Boolean, default: false },

    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Feedback', feedbackSchema);
