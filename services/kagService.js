const gstKnowledgeService = require('./gstKnowledgeService');
const openaiService = require('./openaiService');

// State management
let initialized = false;

// Initialize KAG service
const initializeKAGService = async () => {
    try {
        await gstKnowledgeService.initialize();
        initialized = true;
        console.log('✅ KAG Service initialized successfully');
    } catch (error) {
        console.error('❌ Error initializing KAG Service:', error);
        throw error;
    }
};

// Ensure KAG service is initialized
const ensureInitialized = async () => {
    if (!initialized) {
        await initializeKAGService();
    }
};

// Main KAG processing function
const processQuery = async (query) => {
    await ensureInitialized();
    
    console.log(`🔍 Processing KAG query: ${query}`);
    
    try {
        // Step 1: Knowledge Retrieval
        const knowledgeContext = await retrieveKnowledge(query);
        console.log(`📚 Retrieved ${knowledgeContext.total_items} knowledge items`);
        
        // Step 2: Knowledge Reasoning
        const reasoningSteps = await performReasoning(query, knowledgeContext);
        console.log(`🧠 Generated reasoning steps`);
        
        // Step 3: Answer Generation
        const answer = await generateAnswer(query, knowledgeContext);
        console.log(`💬 Generated answer`);
        
        // Step 4: Confidence Assessment
        const confidence = await assessConfidence(query, knowledgeContext, answer);
        console.log(`📊 Confidence score: ${confidence}`);
        
        return {
            answer: answer,
            knowledgeSources: formatKnowledgeSources(knowledgeContext),
            reasoningSteps: reasoningSteps,
            confidence: confidence,
            processingTime: Date.now()
        };
        
    } catch (error) {
        console.error('Error in KAG processing:', error);
        throw error;
    }
};

// Step 1: Knowledge Retrieval using Knowledge Graph
const retrieveKnowledge = async (query) => {
    const searchResults = await gstKnowledgeService.searchKnowledge(query);
    const structuredKnowledge = await gstKnowledgeService.getStructuredKnowledge(query);
    
    return {
        search_results: searchResults,
        structured_knowledge: structuredKnowledge,
        total_items: searchResults.length,
        query: query,
        timestamp: new Date().toISOString()
    };
};

// Step 2: Knowledge Reasoning
const performReasoning = async (query, knowledgeContext) => {
    try {
        const reasoningSteps = await openaiService.generateReasoningSteps(query, knowledgeContext);
        return reasoningSteps;
    } catch (error) {
        console.error('Error generating reasoning steps:', error);
        return "Reasoning steps could not be generated due to an error.";
    }
};

// Step 3: Answer Generation using LLM with Knowledge Context
const generateAnswer = async (query, knowledgeContext) => {
    try {
        const answer = await openaiService.generateGSTResponse(query, knowledgeContext);
        return answer;
    } catch (error) {
        console.error('Error generating answer:', error);
        return "I apologize, but I encountered an error while generating the answer. Please try again.";
    }
};

// Step 4: Confidence Assessment
const assessConfidence = async (query, knowledgeContext, answer) => {
    try {
        const confidence = await openaiService.calculateConfidenceScore(query, knowledgeContext, answer);
        return confidence;
    } catch (error) {
        console.error('Error calculating confidence:', error);
        return 0.5; // Default confidence if calculation fails
    }
};

// Format knowledge sources for presentation
const formatKnowledgeSources = (knowledgeContext) => {
    const sources = [];
    
    // Add entities
    knowledgeContext.structured_knowledge.entities.forEach(entity => {
        sources.push({
            type: 'Entity',
            name: entity.name,
            description: entity.description,
            relevance: entity.relevance_score
        });
    });
    
    // Add tax rates
    knowledgeContext.structured_knowledge.tax_rates.forEach(rate => {
        sources.push({
            type: 'Tax Rate',
            name: `${rate.rate}% Rate`,
            description: rate.description,
            relevance: rate.relevance_score
        });
    });
    
    // Add compliance forms
    knowledgeContext.structured_knowledge.compliance.forEach(form => {
        sources.push({
            type: 'Compliance',
            name: form.form_name,
            description: form.description,
            relevance: form.relevance_score
        });
    });
    
    // Add rules
    knowledgeContext.structured_knowledge.rules.forEach(rule => {
        sources.push({
            type: 'Rule',
            name: rule.type.replace('_', ' ').toUpperCase(),
            description: rule.description || 'GST Rule',
            relevance: rule.relevance_score
        });
    });
    
    // Sort by relevance
    sources.sort((a, b) => b.relevance - a.relevance);
    
    return sources.slice(0, 5); // Return top 5 sources
};

// Advanced KAG features

// Multi-hop reasoning for complex queries
const performMultiHopReasoning = async (query) => {
    await ensureInitialized();
    
    console.log(`🔄 Performing multi-hop reasoning for: ${query}`);
    
    // Break down complex query into sub-queries
    const subQueries = await decomposeQuery(query);
    const results = [];
    
    for (const subQuery of subQueries) {
        const result = await processQuery(subQuery);
        results.push({
            sub_query: subQuery,
            result: result
        });
    }
    
    // Synthesize final answer
    const finalAnswer = await synthesizeMultiHopAnswer(query, results);
    
    return {
        original_query: query,
        sub_queries: subQueries,
        intermediate_results: results,
        final_answer: finalAnswer,
        reasoning_type: 'multi_hop'
    };
};

// Query decomposition for complex questions
const decomposeQuery = async (query) => {
    const systemMessage = `You are a GST expert. Break down complex GST queries into simpler sub-queries that can be answered independently.`;
    
    const userPrompt = `Break down this GST query into 2-4 simpler sub-queries:

    Query: ${query}
    
    Return only the sub-queries, one per line, without numbering or bullet points.`;
    
    try {
        const response = await openaiService.generateResponse(userPrompt, systemMessage);
        return response.split('\n').filter(q => q.trim().length > 0);
    } catch (error) {
        console.error('Error decomposing query:', error);
        return [query]; // Fallback to original query
    }
};

// Synthesize answers from multiple sub-queries
const synthesizeMultiHopAnswer = async (originalQuery, results) => {
    const systemMessage = `You are a GST expert synthesizing information from multiple sources to answer a complex query.`;
    
    const userPrompt = `Synthesize the following information to answer the original query:

    Original Query: ${originalQuery}
    
    Sub-query Results:
    ${results.map(r => `Q: ${r.sub_query}\nA: ${r.result.answer}`).join('\n\n')}
    
    Provide a comprehensive, well-structured answer that addresses all aspects of the original query.`;
    
    try {
        return await openaiService.generateResponse(userPrompt, systemMessage);
    } catch (error) {
        console.error('Error synthesizing answer:', error);
        return "I encountered an error while synthesizing the answer from multiple sources.";
    }
};

// Knowledge graph traversal for related concepts
const getRelatedConcepts = async (entityId) => {
    await ensureInitialized();
    
    const relatedEntities = await gstKnowledgeService.getRelatedEntities(entityId);
    return relatedEntities;
};

// Validate answer against knowledge graph
const validateAnswer = async (query, answer) => {
    await ensureInitialized();
    
    const systemMessage = `You are validating a GST answer against the knowledge base. Check for accuracy and completeness.`;
    
    const userPrompt = `Validate this GST answer:

    Query: ${query}
    Answer: ${answer}
    
    Rate the answer on:
    1. Accuracy (0-1)
    2. Completeness (0-1)
    3. Clarity (0-1)
    
    Provide a brief validation report.`;
    
    try {
        return await openaiService.generateResponse(userPrompt, systemMessage);
    } catch (error) {
        console.error('Error validating answer:', error);
        return "Answer validation could not be performed.";
    }
};

// Export functional interface
module.exports = {
    initialize: initializeKAGService,
    processQuery,
    performMultiHopReasoning,
    getRelatedConcepts,
    validateAnswer
};
