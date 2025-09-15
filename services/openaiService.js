const OpenAI = require('openai');

// Configuration constants
const MODEL = 'gpt-4o-mini';
const MAX_TOKENS = parseInt(process.env.MAX_TOKENS) || 1000;
const TEMPERATURE = parseFloat(process.env.TEMPERATURE) || 0.3;

// Initialize OpenAI client
const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

// Generate response using OpenAI API
const generateResponse = async (prompt, systemMessage = null) => {
    try {
        const messages = [];
        
        if (systemMessage) {
            messages.push({
                role: 'system',
                content: systemMessage
            });
        }
        
        messages.push({
            role: 'user',
            content: prompt
        });

        const response = await client.chat.completions.create({
            model: MODEL,
            messages: messages,
            max_tokens: MAX_TOKENS,
            temperature: TEMPERATURE
        });

        return response.choices[0].message.content;
    } catch (error) {
        console.error('OpenAI API Error:', error);
        throw new Error(`OpenAI API Error: ${error.message}`);
    }
};

// Generate GST-specific response with knowledge context
const generateGSTResponse = async (query, knowledgeContext) => {
    const systemMessage = `You are an expert GST (Goods and Services Tax) consultant in India. 
    You have access to comprehensive GST knowledge including tax rates, compliance requirements, 
    input tax credit rules, place of supply, time of supply, and other GST provisions.
    
    Guidelines:
    1. Provide accurate, up-to-date GST information based on the knowledge provided
    2. Always cite relevant GST provisions and rules
    3. Be specific about tax rates, due dates, and compliance requirements
    4. If the query involves calculations, show the working
    5. Mention any exceptions or special cases
    6. Use clear, professional language suitable for business owners and tax professionals
    7. If you're unsure about any aspect, clearly state the limitation
    
    Knowledge Context Available:
    ${JSON.stringify(knowledgeContext, null, 2)}`;

    const userPrompt = `Please answer the following GST-related question based on the provided knowledge context:

    Question: ${query}
    
    Please provide a comprehensive answer that includes:
    1. Direct answer to the question
    2. Relevant GST provisions and rules
    3. Any applicable tax rates or calculations
    4. Compliance requirements if applicable
    5. Important exceptions or special cases`;

    return await generateResponse(userPrompt, systemMessage);
};

// Generate reasoning steps for query analysis
const generateReasoningSteps = async (query, knowledgeContext) => {
    const systemMessage = `You are a GST expert analyzing a query. Break down the reasoning process into logical steps.`;

    const userPrompt = `Analyze this GST query and provide step-by-step reasoning:

    Query: ${query}
    
    Knowledge Context: ${JSON.stringify(knowledgeContext, null, 2)}
    
    Provide reasoning steps that show:
    1. How the query relates to GST concepts
    2. Which GST provisions are relevant
    3. The logical flow of analysis
    4. How the knowledge context supports the answer`;

    return await generateResponse(userPrompt, systemMessage);
};

// Calculate confidence score for answer quality
const calculateConfidenceScore = async (query, knowledgeContext, answer) => {
    const systemMessage = `You are evaluating the confidence level of a GST answer based on available knowledge.`;

    const userPrompt = `Evaluate the confidence level (0-1) for this GST answer:

    Query: ${query}
    Answer: ${answer}
    Available Knowledge: ${JSON.stringify(knowledgeContext, null, 2)}
    
    Consider:
    1. Completeness of available knowledge
    2. Specificity of the answer
    3. Whether all aspects of the query are addressed
    4. Clarity and certainty of the response
    
    Respond with only a number between 0 and 1 (e.g., 0.85)`;

    const response = await generateResponse(userPrompt, systemMessage);
    const confidence = parseFloat(response.trim());
    
    return isNaN(confidence) ? 0.7 : Math.max(0, Math.min(1, confidence));
};

// Export functional interface
module.exports = {
    generateResponse,
    generateGSTResponse,
    generateReasoningSteps,
    calculateConfidenceScore
};
