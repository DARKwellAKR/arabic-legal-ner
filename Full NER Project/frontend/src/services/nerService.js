/**
 * NER API Service
 * Communication with backend NER endpoints
 */
import axios from 'axios';
import api from './api';

/**
 * Extract named entities from Arabic text
 */
export const extractEntities = async (text, minConfidence = 0.50, modelVersion = 'v2') => {
    try {
        const response = await api.post('/ner/extract', { text, minConfidence, modelVersion });
        return response.data;
    } catch (error) {
        console.error('Error extracting entities:', error);
        throw error;
    }
};

/**
 * Batch extract entities from multiple texts
 */
export const batchExtractEntities = async (texts, minConfidence = 0.50, modelVersion = 'v2') => {
    try {
        const response = await api.post('/ner/batch', { texts, minConfidence, modelVersion });
        return response.data;
    } catch (error) {
        console.error('Error in batch extraction:', error);
        throw error;
    }
};

/**
 * Get NER model information
 */
export const getModelInfo = async () => {
    try {
        const response = await api.get('/ner/info');
        return response.data;
    } catch (error) {
        console.error('Error getting model info:', error);
        throw error;
    }
};

/**
 * Annotate a PDF document with NER highlights
 * @param {File} file - PDF file to analyze
 * @param {number} minConfidence - Minimum confidence threshold (0-1)
 * @param {string} modelVersion - 'v1' or 'v2'
 * @returns {Promise<Blob>} Response blob containing the annotated PDF
 */
export const annotatePDF = async (file, minConfidence = 0.50, modelVersion = 'v2') => {
    try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('minConfidence', minConfidence);
        formData.append('modelVersion', modelVersion);

        // Call Render directly (bypass Vercel 10s timeout - OCR can take 20-30s)
        const renderUrl = import.meta.env.PROD
            ? 'https://ner-arabic-backend.onrender.com'
            : 'http://localhost:5000';

        const response = await axios.post(`${renderUrl}/api/ner/pdf`, formData, {
            withCredentials: true,
            headers: { 'Content-Type': 'multipart/form-data' },
            responseType: 'blob',
            timeout: 300000 // 5 minutes
        });
        return response.data;
    } catch (error) {
        console.error('Error annotating PDF:', error);
        throw error;
    }
};


/**
 * Use AI to fix/generate tokens and tags
 * @param {string} text - Arabic text to process
 */
export const FixWithAI = async (text) => {
    try {
        const response = await api.post('/ner/fix', { text });
        return response.data;
    } catch (error) {
        console.error('Error in AI Fix:', error);
        throw error;
    }
};

/**
 * Save corrected NER data for fine-tuning
 * @param {object} data - Object containing text, tokens, tags, entities
 */
export const saveData = async (data) => {
    try {
        // Serialize entities to plain objects so React proxies don't corrupt the JSON
        const entities = (data.entities || []).map(e => ({
            text:       String(e.text       || ''),
            type:       String(e.type       || ''),
            start:      Number(e.start      ?? 0),
            end:        Number(e.end        ?? 0),
            confidence: Number(e.confidence ?? 0)
        }));

        const response = await api.post('/ner/save', { ...data, entities });
        return response.data;
    } catch (error) {
        console.error('Error saving dataset:', error);
        throw error;
    }
};

export default {
    extractEntities,
    batchExtractEntities,
    getModelInfo,
    annotatePDF,
    FixWithAI,
    saveData
};
