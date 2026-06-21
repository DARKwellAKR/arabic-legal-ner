/**
 * NER Service - Communicates with Python NER microservice
 */
const axios = require('axios');

const defaultNerUrl = process.env.NODE_ENV === 'production' 
    ? 'https://saddikzrelli-ner-arabic-v2.hf.space' 
    : 'http://localhost:5001';

const NER_SERVICE_URL = process.env.NER_SERVICE_URL || defaultNerUrl;
const NER_SERVICE_TIMEOUT = parseInt(process.env.NER_SERVICE_TIMEOUT || '300000'); // 5 minutes

/**
 * HTTP client configured for NER service
 */
const nerClient = axios.create({
    baseURL: NER_SERVICE_URL,
    timeout: NER_SERVICE_TIMEOUT,

    headers: {
        'Content-Type': 'application/json'
    }
});

/**
 * Extract entities from text
 * @param {string} text - Arabic text to analyze
 * @param {number} minConfidence - Minimum confidence threshold (0-1)
 * @returns {Promise<Object>} Response with entities
 */
const extractEntities = async (text, minConfidence = 0.50, modelVersion = 'v2') => {
    try {
        const response = await nerClient.post('/api/ner/extract', {
            text,
            min_confidence: minConfidence,
            model_version: modelVersion
        });
        return response.data;
    } catch (error) {
        console.error('Error calling NER service:', error.message);

        if (error.code === 'ECONNREFUSED') {
            throw new Error('NER service is not available. Please ensure the Python service is running.');
        }

        if (error.response) {
            throw new Error(error.response.data?.error || 'NER service returned an error');
        }

        throw error;
    }
};

/**
 * Batch extract entities from multiple texts
 * @param {string[]} texts - Array of texts to analyze
 * @param {number} minConfidence - Minimum confidence threshold (0-1)
 * @returns {Promise<Object>} Response with batch results
 */
const batchExtractEntities = async (texts, minConfidence = 0.50, modelVersion = 'v2') => {
    try {
        const response = await nerClient.post('/api/ner/batch', {
            texts,
            min_confidence: minConfidence,
            model_version: modelVersion
        });
        return response.data;
    } catch (error) {
        console.error('Error calling NER batch service:', error.message);

        if (error.code === 'ECONNREFUSED') {
            throw new Error('NER service is not available. Please ensure the Python service is running.');
        }

        if (error.response) {
            throw new Error(error.response.data?.error || 'NER service returned an error');
        }

        throw error;
    }
};

/**
 * Get NER model information
 * @returns {Promise<Object>} Model information
 */
const getModelInfo = async () => {
    try {
        const response = await nerClient.get('/api/ner/info');
        return response.data;
    } catch (error) {
        console.error('Error getting NER model info:', error.message);
        throw error;
    }
};

/**
 * Check NER service health
 * @returns {Promise<Object>} Health status
 */
const checkHealth = async () => {
    try {
        const response = await nerClient.get('/health');
        return response.data;
    } catch (error) {
        return {
            status: 'unhealthy',
            error: error.message
        };
    }
};

const FormData = require('form-data');

/**
 * Annotate PDF with NER highlights
 * @param {Buffer} fileBuffer - The PDF file buffer
 * @param {string} filename - Original filename
 * @param {number} minConfidence - Minimum confidence threshold
 * @returns {Promise<Buffer>} Annotated PDF buffer
 */
const annotatePDF = async (fileBuffer, filename, minConfidence = 0.50, modelVersion = 'v2') => {
    try {
        const formData = new FormData();
        formData.append('file', fileBuffer, filename);
        formData.append('min_confidence', minConfidence);
        formData.append('model_version', modelVersion);

        const response = await nerClient.post('/api/ner/pdf', formData, {
            headers: {
                ...formData.getHeaders()
            },
            responseType: 'arraybuffer' // crucial for PDF binary
        });
        
        return response.data;
    } catch (error) {
        console.error('Error calling NER PDF service:', error.message);

        if (error.code === 'ECONNREFUSED') {
            throw new Error('NER service is not available. Please ensure the Python service is running.');
        }

        throw error;
    }
};

/**
 * Use AI to fix entities (forward to Python service)
 * @param {string} text - Arabic text to analyze
 * @returns {Promise<Object>} Response with tokens and tags
 */
const fixEntities = async (text) => {
    try {
        const response = await nerClient.post('/api/ner/fix', { text });
        return response.data;
    } catch (error) {
        console.error('Error calling NER fix service:', error.message);
        throw error;
    }
};

/**
 * Save corrected dataset (forward to Python service)
 * @param {Object} data - Dataset object (text, tokens, tags)
 * @returns {Promise<Object>} Response status
 */
const saveData = async (data) => {
    try {
        const response = await nerClient.post('/api/ner/save', data);
        return response.data;
    } catch (error) {
        console.error('Error calling NER save service:', error.message);
        throw error;
    }
};

module.exports = {
    extractEntities,
    batchExtractEntities,
    getModelInfo,
    checkHealth,
    annotatePDF,
    fixEntities,
    saveData
};
