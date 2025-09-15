const fs = require('fs').promises;
const path = require('path');

// State management for knowledge graph
let knowledgeGraph = null;
let initialized = false;

// Initialize knowledge graph
const initializeKnowledgeGraph = async () => {
    try {
        const knowledgePath = path.join(__dirname, '..', 'data', 'gst_knowledge.json');
        const knowledgeData = await fs.readFile(knowledgePath, 'utf8');
        knowledgeGraph = JSON.parse(knowledgeData);
        initialized = true;
        console.log('✅ GST Knowledge Graph loaded successfully');
    } catch (error) {
        console.error('❌ Error loading GST knowledge graph:', error);
        throw error;
    }
};

// Ensure knowledge graph is initialized
const ensureInitialized = async () => {
    if (!initialized) {
        await initializeKnowledgeGraph();
    }
};

// Search for relevant knowledge based on query
const searchKnowledge = async (query) => {
    await ensureInitialized();
    
    const queryLower = query.toLowerCase();
    const results = [];
    
    // Search in entities
    for (const [entityId, entity] of Object.entries(knowledgeGraph.knowledge_graph.entities)) {
        if (matchesQuery(entity, queryLower)) {
            results.push({
                type: 'entity',
                id: entityId,
                name: entity.name,
                description: entity.description,
                properties: entity.properties,
                relevance_score: calculateRelevance(entity, queryLower)
            });
        }
    }

    // Search in tax rates
    for (const [rateId, rateInfo] of Object.entries(knowledgeGraph.tax_rates)) {
        if (matchesQuery(rateInfo, queryLower)) {
            results.push({
                type: 'tax_rate',
                id: rateId,
                rate: rateInfo.rate,
                description: rateInfo.description,
                examples: rateInfo.examples,
                relevance_score: calculateRelevance(rateInfo, queryLower)
            });
        }
    }

    // Search in compliance requirements
    for (const [formId, formInfo] of Object.entries(knowledgeGraph.compliance_requirements)) {
        if (matchesQuery(formInfo, queryLower)) {
            results.push({
                type: 'compliance',
                id: formId,
                form_name: formInfo.form_name,
                description: formInfo.description,
                frequency: formInfo.frequency,
                due_date: formInfo.due_date,
                relevance_score: calculateRelevance(formInfo, queryLower)
            });
        }
    }

    // Search in input tax credit
    if (queryLower.includes('input tax credit') || queryLower.includes('itc')) {
        results.push({
            type: 'input_tax_credit',
            id: 'itc_info',
            eligibility: knowledgeGraph.input_tax_credit.eligibility,
            restrictions: knowledgeGraph.input_tax_credit.restrictions,
            relevance_score: 0.9
        });
    }

    // Search in place of supply
    if (queryLower.includes('place of supply') || queryLower.includes('pos')) {
        results.push({
            type: 'place_of_supply',
            id: 'pos_info',
            goods: knowledgeGraph.place_of_supply.goods,
            services: knowledgeGraph.place_of_supply.services,
            relevance_score: 0.9
        });
    }

    // Search in time of supply
    if (queryLower.includes('time of supply') || queryLower.includes('tos')) {
        results.push({
            type: 'time_of_supply',
            id: 'tos_info',
            goods: knowledgeGraph.time_of_supply.goods,
            services: knowledgeGraph.time_of_supply.services,
            relevance_score: 0.9
        });
    }

    // Search in reverse charge
    if (queryLower.includes('reverse charge') || queryLower.includes('rcm')) {
        results.push({
            type: 'reverse_charge',
            id: 'rcm_info',
            description: knowledgeGraph.reverse_charge.description,
            applicable_cases: knowledgeGraph.reverse_charge.applicable_cases,
            relevance_score: 0.9
        });
    }

    // Search in exemptions
    if (queryLower.includes('exempt') || queryLower.includes('exemption')) {
        results.push({
            type: 'exemptions',
            id: 'exemptions_info',
            goods: knowledgeGraph.exemptions.goods,
            services: knowledgeGraph.exemptions.services,
            relevance_score: 0.9
        });
    }

    // Sort by relevance score
    results.sort((a, b) => b.relevance_score - a.relevance_score);
    
    return results.slice(0, 10); // Return top 10 results
};

// Helper function to check if item matches query
const matchesQuery = (item, queryLower) => {
    const searchableText = [
        item.name || '',
        item.description || '',
        item.form_name || '',
        ...(item.examples || []),
        ...(item.eligibility || []),
        ...(item.restrictions || []),
        ...(item.applicable_cases || []),
        ...(item.goods || []),
        ...(item.services || [])
    ].join(' ').toLowerCase();

    return searchableText.includes(queryLower) || 
           queryLower.split(' ').some(word => searchableText.includes(word));
};

// Helper function to calculate relevance score
const calculateRelevance = (item, queryLower) => {
    let score = 0;
    const queryWords = queryLower.split(' ');
    
    // Check exact matches
    if (item.name && item.name.toLowerCase().includes(queryLower)) {
        score += 1.0;
    }
    
    if (item.description && item.description.toLowerCase().includes(queryLower)) {
        score += 0.8;
    }

    // Check word matches
    queryWords.forEach(word => {
        if (word.length > 2) { // Ignore short words
            const searchableText = [
                item.name || '',
                item.description || '',
                item.form_name || ''
            ].join(' ').toLowerCase();
            
            if (searchableText.includes(word)) {
                score += 0.3;
            }
        }
    });

    return Math.min(score, 1.0);
};

// Get related entities based on relationships
const getRelatedEntities = async (entityId) => {
    await ensureInitialized();
    
    const relationships = knowledgeGraph.knowledge_graph.relationships;
    const related = [];
    
    relationships.forEach(rel => {
        if (rel.from === entityId) {
            related.push({
                entity: rel.to,
                relationship: rel.type,
                description: rel.description
            });
        } else if (rel.to === entityId) {
            related.push({
                entity: rel.from,
                relationship: rel.type,
                description: rel.description
            });
        }
    });
    
    return related;
};

// Get knowledge statistics
const getKnowledgeStats = async () => {
    await ensureInitialized();
    
    const entities = Object.keys(knowledgeGraph.knowledge_graph.entities);
    const relationships = knowledgeGraph.knowledge_graph.relationships;
    const taxRates = Object.keys(knowledgeGraph.tax_rates);
    const complianceForms = Object.keys(knowledgeGraph.compliance_requirements);
    
    return {
        total_entities: entities.length,
        total_relationships: relationships.length,
        total_tax_rates: taxRates.length,
        total_compliance_forms: complianceForms.length,
        last_updated: new Date().toISOString()
    };
};

// Get structured knowledge for reasoning
const getStructuredKnowledge = async (query) => {
    await ensureInitialized();
    
    const searchResults = await searchKnowledge(query);
    const structuredKnowledge = {
        entities: [],
        tax_rates: [],
        compliance: [],
        rules: [],
        relationships: []
    };

    searchResults.forEach(result => {
        switch (result.type) {
            case 'entity':
                structuredKnowledge.entities.push(result);
                break;
            case 'tax_rate':
                structuredKnowledge.tax_rates.push(result);
                break;
            case 'compliance':
                structuredKnowledge.compliance.push(result);
                break;
            case 'input_tax_credit':
            case 'place_of_supply':
            case 'time_of_supply':
            case 'reverse_charge':
            case 'exemptions':
                structuredKnowledge.rules.push(result);
                break;
        }
    });

    return structuredKnowledge;
};

// Export functional interface
module.exports = {
    initialize: initializeKnowledgeGraph,
    searchKnowledge,
    getRelatedEntities,
    getKnowledgeStats,
    getStructuredKnowledge
};
