const mongoose = require('mongoose');

const modelMetricSchema = new mongoose.Schema({
    domain: {
        type: String,
        enum: ['legal', 'medical', 'financial'],
        required: true
    },
    accuracy: {
        type: Number,
        min: 0,
        max: 1,
        required: true
    },
    precision: {
        type: Number,
        min: 0,
        max: 1,
        required: true
    },
    recall: {
        type: Number,
        min: 0,
        max: 1,
        required: true
    },
    f1Score: {
        type: Number,
        min: 0,
        max: 1,
        required: true
    },
    totalPredictions: {
        type: Number,
        default: 0
    },
    entityTypeMetrics: [{
        entityType: String,
        precision: Number,
        recall: Number,
        f1Score: Number,
        count: Number
    }],
    timestamp: {
        type: Date,
        default: Date.now
    }
});

// Index for efficient querying by domain and timestamp
modelMetricSchema.index({ domain: 1, timestamp: -1 });

module.exports = mongoose.model('ModelMetric', modelMetricSchema);
