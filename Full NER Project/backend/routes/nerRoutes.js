const express = require('express');
const router = express.Router();
const {
    extractEntities,
    batchExtractEntities,
    getModelInfo,
    checkHealth,
    processPDF,
    fixEntities,
    saveData,
    ocrImage
} = require('../controllers/nerController');
const { searchMyAnnotations } = require('../controllers/adminController');
const multer = require('multer');
const upload = multer({ 
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});
const { protect } = require('../middleware/auth');

/**
 * @route   GET /api/ner/health
 * @desc    Check NER service health
 * @access  Public
 */
router.get('/health', checkHealth);

/**
 * @route   POST /api/ner/extract
 * @desc    Extract named entities from text
 * @access  Private
 */
router.post('/extract', protect, extractEntities);

/**
 * @route   POST /api/ner/batch
 * @desc    Batch extract entities from multiple texts
 * @access  Private
 */
router.post('/batch', protect, batchExtractEntities);

/**
 * @route   GET /api/ner/info
 * @desc    Get NER model information
 * @access  Private
 */
router.get('/info', protect, getModelInfo);

/**
 * @route   POST /api/ner/pdf
 * @desc    Annotate PDF with NER highlights
 * @access  Private
 */
router.post(
    '/pdf',
    protect,
    upload.single('file'),
    processPDF
);

/**
 * @route   POST /api/ner/fix
 * @desc    Get AI fix for entities (tokens + tags)
 * @access  Private
 */
router.post('/fix', protect, fixEntities);

/**
 * @route   POST /api/ner/ocr-image
 * @desc    Extract text from an image via Mistral vision OCR
 * @access  Private
 */
router.post('/ocr-image', protect, upload.single('file'), ocrImage);

/**
 * @route   POST /api/ner/save
 * @desc    Save corrected dataset
 * @access  Private
 */
router.post('/save', protect, saveData);

/**
 * @route   GET /api/ner/search
 * @desc    Search user's own annotations by keyword
 * @access  Private
 */
router.get('/search', protect, searchMyAnnotations);

module.exports = router;
