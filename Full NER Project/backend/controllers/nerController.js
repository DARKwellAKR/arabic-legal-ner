/**
 * NER Controller - Handles NER-related requests
 */
const nerService = require('../services/nerService');

/**
 * @route   POST /api/ner/extract
 * @desc    Extract named entities from text
 * @access  Private (requires authentication)
 */
exports.extractEntities = async (req, res, next) => {
    try {
        const { text, minConfidence, modelVersion } = req.body;

        if (!text || typeof text !== 'string') {
            return res.status(400).json({ success: false, message: 'Text is required and must be a string' });
        }
        if (!text.trim()) {
            return res.status(400).json({ success: false, message: 'Text cannot be empty' });
        }

        const result = await nerService.extractEntities(text, minConfidence, modelVersion);
        res.status(200).json({ success: true, data: result });

    } catch (error) {
        console.error('Error in extractEntities controller:', error);
        res.status(500).json({ success: false, message: error.message || 'Failed to extract entities' });
    }
};

/**
 * @route   POST /api/ner/batch
 * @desc    Batch extract entities from multiple texts
 * @access  Private (requires authentication)
 */
exports.batchExtractEntities = async (req, res, next) => {
    try {
        const { texts, minConfidence, modelVersion } = req.body;

        if (!texts || !Array.isArray(texts)) {
            return res.status(400).json({ success: false, message: 'texts is required and must be an array' });
        }
        if (texts.length === 0) {
            return res.status(400).json({ success: false, message: 'texts array cannot be empty' });
        }

        const result = await nerService.batchExtractEntities(texts, minConfidence, modelVersion);
        res.status(200).json({ success: true, data: result });

    } catch (error) {
        console.error('Error in batchExtractEntities controller:', error);
        res.status(500).json({ success: false, message: error.message || 'Failed to batch extract entities' });
    }
};

/**
 * @route   GET /api/ner/info
 * @desc    Get NER model information
 * @access  Private (requires authentication)
 */
exports.getModelInfo = async (req, res, next) => {
    try {
        const result = await nerService.getModelInfo();
        res.status(200).json({ success: true, data: result });
    } catch (error) {
        console.error('Error in getModelInfo controller:', error);
        res.status(500).json({ success: false, message: error.message || 'Failed to get model information' });
    }
};

/**
 * @route   GET /api/ner/health
 * @desc    Check NER service health
 * @access  Public
 */
exports.checkHealth = async (req, res, next) => {
    try {
        const result = await nerService.checkHealth();
        const status = result.status === 'healthy' ? 200 : 503;
        res.status(status).json({ success: result.status === 'healthy', data: result });
    } catch (error) {
        console.error('Error in checkHealth controller:', error);
        res.status(503).json({ success: false, message: 'NER service is unavailable' });
    }
};

/**
 * @route   POST /api/ner/pdf
 * @desc    Annotate PDF with NER highlights and return annotated PDF
 * @access  Private (requires authentication)
 */
exports.processPDF = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No file uploaded' });
        }
        if (req.file.mimetype !== 'application/pdf') {
            return res.status(400).json({ success: false, message: 'Only PDF files are supported' });
        }

        const minConfidence = req.body.minConfidence || 0.50;
        const modelVersion = req.body.modelVersion || 'v2';
        const annotatedPdfBuffer = await nerService.annotatePDF(
            req.file.buffer, req.file.originalname, minConfidence, modelVersion
        );

        const outFilename = `annotated_${req.file.originalname.replace(/\.pdf$/i, '')}.docx`;

        res.set({
            'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'Content-Disposition': `attachment; filename="${outFilename}"`,
            'Content-Length': annotatedPdfBuffer.length
        });
        res.send(annotatedPdfBuffer);

    } catch (error) {
        console.error('Error in processPDF controller:', error);
        res.status(500).json({ success: false, message: error.message || 'Failed to process PDF' });
    }
};

/**
 * @route   POST /api/ner/fix
 * @desc    Get AI fix for entities (tokens + tags)
 * @access  Private
 */
exports.fixEntities = async (req, res, next) => {
    try {
        const { text } = req.body;
        if (!text) {
            return res.status(400).json({ success: false, message: 'Text is required' });
        }
        const result = await nerService.fixEntities(text);
        res.status(200).json(result);
    } catch (error) {
        console.error('Error in fixEntities controller:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * @route   POST /api/ner/save
 * @desc    Save corrected dataset
 * @access  Private
 */
exports.saveData = async (req, res, next) => {
    try {
        const { text, tokens, tags, entities, isPersonal, source, sourceFile } = req.body;

        // 1. Always save to MongoDB first (this is the reliable store)
        const Annotation = require('../models/Annotation');

        // Safely coerce entities to a real array of plain objects regardless
        // of whether it arrives as an Array, a JSON string, or an inspect() blob.
        const safeArray = (val) => {
            if (!val) return [];
            if (Array.isArray(val)) return val;
            if (typeof val === 'string') {
                try { return JSON.parse(val); } catch { return []; }
            }
            return [];
        };

        const cleanEntities = safeArray(entities).map(e => ({
            text:       String(e.text       || ''),
            type:       String(e.type       || ''),
            start:      Number(e.start      ?? 0),
            end:        Number(e.end        ?? 0),
            confidence: Number(e.confidence ?? 0)
        }));

        let savedAnnotation = null;
        if (req.user && req.user.id) {
            savedAnnotation = await Annotation.create({
                userId: req.user.id,
                text,
                tokens:     Array.isArray(tokens) ? tokens : [],
                tags:       Array.isArray(tags)   ? tags   : [],
                entities:   cleanEntities,
                isPersonal: !!isPersonal,
                source:     source     || 'text',
                sourceFile: sourceFile || null
            });
        }

        // 2. Try to also forward to Python service for training (best-effort, non-blocking)
        try {
            const nerService = require('../services/nerService');
            await nerService.saveData({ text, tokens, tags });
        } catch (pyError) {
            // Python service failed — log it but don't fail the user request.
            // MongoDB already has the data, which is what matters for search/feedback.
            console.warn('[saveData] Python NER service save failed (non-fatal):', pyError.message);
        }

        res.status(200).json({
            success: true,
            message: 'Annotation saved successfully',
            data: savedAnnotation
        });

    } catch (error) {
        console.error('Error in saveData controller:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};


/**
 * @route   POST /api/ner/ocr-image
 * @desc    Extract text from image using Mistral vision OCR (via Python service)
 * @access  Private
 */
exports.ocrImage = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No image file uploaded' });
        }
        const FormData = require('form-data');
        const axios = require('axios');
        const form = new FormData();
        form.append('file', req.file.buffer, {
            filename: req.file.originalname || 'image.jpg',
            contentType: req.file.mimetype || 'image/jpeg'
        });
        const nerUrl = process.env.NER_SERVICE_URL ||
            (process.env.NODE_ENV === 'production'
                ? 'https://saddikzrelli-ner-arabic-v2.hf.space'
                : 'http://localhost:5001');
        const response = await axios.post(nerUrl + '/api/ner/ocr-image', form, {
            headers: form.getHeaders(),
            timeout: 60000
        });
        return res.status(200).json(response.data);
    } catch (error) {
        console.error('ocrImage error:', error.message);
        res.status(500).json({ success: false, message: 'Failed to extract text from image' });
    }
};
