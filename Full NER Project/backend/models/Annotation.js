const mongoose = require('mongoose');

const annotationSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    text: {
        type: String,
        required: [true, 'Text is required']
    },
    tokens: [String],
    tags: [String],
    entities: { type: [mongoose.Schema.Types.Mixed], default: [] },
    // 'text' = manual NER, 'pdf' = from PDFMarker
    source: { type: String, enum: ['text', 'pdf'], default: 'text' },
    // Original filename (PDFs only)
    sourceFile: { type: String, default: null },
    // Personal save — only visible to the owner, not to admin search
    isPersonal: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Annotation', annotationSchema);
