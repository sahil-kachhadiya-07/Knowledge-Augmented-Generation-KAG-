const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
require('dotenv').config();

const kagService = require('./services/kagService');
const gstKnowledgeService = require('./services/gstKnowledgeService');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// KAG API endpoints
app.post('/api/query', async (req, res) => {
    try {
        const { question } = req.body;
        
        if (!question) {
            return res.status(400).json({ 
                error: 'Question is required' 
            });
        }

        console.log(`Processing query: ${question}`);
        
        // Process the query using KAG
        const result = await kagService.processQuery(question);
        
        res.json({
            success: true,
            question: question,
            answer: result.answer,
            knowledge_sources: result.knowledgeSources,
            reasoning_steps: result.reasoningSteps,
            confidence: result.confidence
        });
        
    } catch (error) {
        console.error('Error processing query:', error);
        res.status(500).json({ 
            error: 'Internal server error',
            message: error.message 
        });
    }
});

// Get knowledge graph statistics
app.get('/api/knowledge/stats', async (req, res) => {
    try {
        const stats = await gstKnowledgeService.getKnowledgeStats();
        res.json({
            success: true,
            stats: stats
        });
    } catch (error) {
        console.error('Error getting knowledge stats:', error);
        res.status(500).json({ 
            error: 'Internal server error',
            message: error.message 
        });
    }
});

// Search knowledge base
app.get('/api/knowledge/search', async (req, res) => {
    try {
        const { q } = req.query;
        
        if (!q) {
            return res.status(400).json({ 
                error: 'Search query is required' 
            });
        }

        const results = await gstKnowledgeService.searchKnowledge(q);
        res.json({
            success: true,
            query: q,
            results: results
        });
        
    } catch (error) {
        console.error('Error searching knowledge:', error);
        res.status(500).json({ 
            error: 'Internal server error',
            message: error.message 
        });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'healthy',
        timestamp: new Date().toISOString(),
        service: 'KAG GST POC'
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ 
        error: 'Internal server error',
        message: err.message 
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ 
        error: 'Not found',
        message: 'The requested resource was not found' 
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 KAG GST POC Server running on port ${PORT}`);
    console.log(`📊 Knowledge base loaded with GST laws`);
    console.log(`🔗 API endpoints available at http://localhost:${PORT}/api`);
    console.log(`🌐 Web interface available at http://localhost:${PORT}`);
});

module.exports = app;
