# KAG GST POC - Knowledge-Augmented Generation for GST Laws

A proof of concept implementation of Knowledge-Augmented Generation (KAG) for Indian GST (Goods and Services Tax) laws using Express.js and OpenAI.

## 🚀 Features

- **Knowledge-Augmented Generation**: Combines structured knowledge graphs with LLM reasoning
- **GST Knowledge Base**: Comprehensive GST laws, tax rates, compliance requirements
- **OpenAI Integration**: Uses GPT-3.5-turbo for intelligent responses
- **Structured Knowledge Retrieval**: Semantic search through GST knowledge graph
- **Confidence Scoring**: AI-powered confidence assessment for answers
- **Modern Web Interface**: Clean, responsive UI for testing queries
- **Functional Programming**: Pure functions for better maintainability and testability

## 🏗️ Architecture

### Core Components

1. **KAG Service** (`services/kagService.js`)
   - Main orchestrator for knowledge retrieval and reasoning
   - Implements multi-hop reasoning for complex queries
   - Coordinates between knowledge graph and LLM
   - **Functional approach**: Pure functions for better testability and modularity

2. **GST Knowledge Service** (`services/gstKnowledgeService.js`)
   - Manages structured GST knowledge base
   - Performs semantic search and knowledge retrieval
   - Handles knowledge graph relationships
   - **Functional approach**: Stateless functions with immutable data handling

3. **OpenAI Service** (`services/openaiService.js`)
   - Interfaces with OpenAI API
   - Generates contextual responses using knowledge
   - Provides confidence scoring and reasoning steps
   - **Functional approach**: Pure functions for API interactions

4. **Express Server** (`server.js`)
   - RESTful API endpoints
   - Static file serving for web interface
   - Error handling and middleware

## 📊 Knowledge Base

The GST knowledge base includes:

- **Tax Components**: CGST, SGST, IGST, UTGST
- **Tax Rates**: 0%, 5%, 12%, 18%, 28% with examples
- **Compliance Forms**: GSTR-1, GSTR-3B, GSTR-9
- **Registration Thresholds**: For goods and services
- **Input Tax Credit**: Eligibility and restrictions
- **Place of Supply**: Rules for goods and services
- **Time of Supply**: Determination rules
- **Reverse Charge**: Applicable cases
- **Exemptions**: Goods and services

## 🛠️ Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- OpenAI API key

### Installation

1. **Clone or download the project**
   ```bash
   cd KAG
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   ```
   
   Edit `.env` file and add your OpenAI API key:
   ```
   OPENAI_API_KEY=your_openai_api_key_here
   PORT=3000
   NODE_ENV=development
   ```

4. **Start the server**
   ```bash
   npm start
   ```
   
   For development with auto-reload:
   ```bash
   npm run dev
   ```

5. **Access the application**
   - Web Interface: http://localhost:3000
   - API Health Check: http://localhost:3000/api/health

## 🔧 API Endpoints

### POST `/api/query`
Submit a GST-related question for KAG processing.

**Request:**
```json
{
  "question": "What is the GST rate for restaurant services?"
}
```

**Response:**
```json
{
  "success": true,
  "question": "What is the GST rate for restaurant services?",
  "answer": "Restaurant services have different GST rates...",
  "knowledge_sources": [...],
  "reasoning_steps": "...",
  "confidence": 0.85
}
```

### GET `/api/knowledge/stats`
Get knowledge base statistics.

**Response:**
```json
{
  "success": true,
  "stats": {
    "total_entities": 5,
    "total_relationships": 4,
    "total_tax_rates": 5,
    "total_compliance_forms": 3
  }
}
```

### GET `/api/knowledge/search?q=query`
Search the knowledge base directly.

## 💡 Example Queries

Try these example questions in the web interface:

- "What is the GST rate for restaurant services?"
- "When is GSTR-3B due for filing?"
- "What are the eligibility criteria for input tax credit?"
- "What is the place of supply rule for goods?"
- "What is reverse charge mechanism in GST?"
- "What are the GST registration threshold limits?"

## 🧠 How KAG Works

1. **Knowledge Retrieval**: Searches the structured GST knowledge graph for relevant information
2. **Semantic Reasoning**: Uses LLM to understand query intent and context
3. **Answer Generation**: Combines retrieved knowledge with LLM reasoning
4. **Confidence Assessment**: Evaluates answer quality and completeness
5. **Source Attribution**: Provides transparency on knowledge sources used

## 🔍 Key Differences from RAG

- **Structured Knowledge**: Uses knowledge graphs instead of just text chunks
- **Logical Reasoning**: Incorporates symbolic logic and numerical computation
- **Relationship Awareness**: Understands connections between GST concepts
- **Domain-Specific**: Tailored for GST laws with specialized knowledge representation

## 📁 Project Structure

```
KAG/
├── data/
│   └── gst_knowledge.json          # GST knowledge base
├── services/
│   ├── kagService.js               # Main KAG orchestrator
│   ├── gstKnowledgeService.js      # Knowledge graph management
│   └── openaiService.js            # OpenAI API integration
├── public/
│   └── index.html                  # Web interface
├── server.js                       # Express server
├── package.json                    # Dependencies
├── env.example                     # Environment variables template
└── README.md                       # This file
```

## 🚀 Future Enhancements

- [ ] Multi-hop reasoning for complex queries
- [ ] Real-time knowledge base updates
- [ ] Advanced confidence scoring
- [ ] Query history and analytics
- [ ] Integration with official GST APIs
- [ ] Support for multiple languages
- [ ] Advanced visualization of knowledge graphs

## 📝 License

MIT License - feel free to use and modify for your projects.

## 🤝 Contributing

This is a proof of concept. Contributions and improvements are welcome!

---

**Note**: This is a demonstration project. For production use, ensure proper validation, security measures, and compliance with relevant regulations.
