# AI-First HCP CRM
<img width="1910" height="1027" alt="Screenshot 2026-01-19 183154" src="https://github.com/user-attachments/assets/7220ffba-e4e5-4f09-b835-2c9b26abe028" />

An AI-powered Customer Relationship Management system for Healthcare Professional (HCP) interactions, featuring natural language processing and automatic form population.

## 🌟 Features

- **AI-Driven Form Control**: AI assistant completely controls form fields - no manual input required
- **Natural Language Processing**: Describe interactions naturally, AI extracts structured data
- **Entity Extraction**: Automatically identifies HCP names, products, sentiment, dates, and materials
- **Tool-Based Architecture**: 5 specialized AI tools for logging, editing, compliance checking, and more
- **Real-Time Updates**: Form updates instantly as you chat with the AI
- **Professional UI**: Minimalist white theme designed for pharmaceutical field representatives

## 🏗️ Architecture

### Tech Stack

**Backend:**
- FastAPI (Python web framework)
- Groq SDK (LLM integration with llama-3.3-70b-versatile)
- SQLAlchemy (ORM)
- Pydantic v2 (Data validation)
- SQLite (Database)

**Frontend:**
- React + Vite
- Redux Toolkit (State management)
- Modern CSS with Google Inter font

### AI Integration

The system uses **Groq's native SDK** with function calling to power five AI tools:

1. **Log Interaction** - Extract HCP interaction details from natural language
2. **Edit Interaction** - Apply corrections to form fields
3. **Schedule Follow-Up** - Schedule future actions
4. **Material Tracker** - Track materials shared with HCPs
5. **Compliance Checker** - Validate content for regulatory compliance

## 🚀 Quick Start

### Prerequisites

- Python 3.8+
- Node.js 16+
- Groq API Key ([Get one here](https://console.groq.com))

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env and add your GROQ_API_KEY

# Run server
uvicorn app.main:app --reload
```

Backend will run on `http://localhost:8000`

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

Frontend will run on `http://localhost:5173`

## 📝 Usage

1. Open the application at `http://localhost:5173`
2. Chat with the AI assistant in natural language:
   - *"I met Dr. Smith today and discussed CardioMed. He was very positive and I shared the clinical trial brochures."*
3. Watch as the AI:
   - Extracts entities (HCP, product, sentiment, materials)
   - Populates the form automatically
   - Stores the interaction in the database
   - Provides a conversational confirmation

### Example Interactions

**Logging an Interaction:**
```
You: I met Dr. Johnson yesterday. We discussed HeartMed and he seemed interested. I gave him the product brochure.

AI: Got it! I've logged your interaction with Dr. Johnson:
- HCP: Dr. Johnson
- Date: Yesterday
- Product: HeartMed
- Sentiment: Positive (interested)
- Materials: Product brochure
```

**Making Corrections:**
```
You: Actually, it was Dr. Johnston, not Johnson

AI: Updated! I've corrected the HCP name to Dr. Johnston.
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the `backend` directory:

```env
DATABASE_URL=sqlite:///./crm.db
GROQ_API_KEY=your_groq_api_key_here
```

### Supported Models

The system uses `llama-3.3-70b-versatile` by default. You can change the model in `backend/app/core/config.py`:

```python
GROQ_MODEL: str = "llama-3.3-70b-versatile"
```

## 📚 API Documentation

Once the backend is running, visit:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

### Key Endpoints

- `POST /api/v1/agent/chat` - Chat with AI assistant
- `GET /api/v1/interactions` - List all interactions
- `POST /api/v1/interactions` - Create interaction manually

## 🗂️ Project Structure

```
AI_HCP_CRM/
├── backend/
│   ├── app/
│   │   ├── ai/
│   │   │   ├── agent.py       # Groq SDK integration & function calling
│   │   │   └── tools.py       # AI tool implementations
│   │   ├── api/
│   │   │   └── endpoints.py   # FastAPI routes
│   │   ├── core/
│   │   │   └── config.py      # Configuration & settings
│   │   ├── models.py          # SQLAlchemy models
│   │   ├── db.py              # Database configuration
│   │   └── main.py            # FastAPI application
│   ├── requirements.txt
│   ├── .env.example
│   └── .env                   # Your configuration (gitignored)
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChatInterface.jsx
│   │   │   └── InteractionForm.jsx
│   │   ├── store/
│   │   │   ├── index.js
│   │   │   └── chatSlice.js
│   │   ├── App.jsx
│   │   └── index.css
│   ├── package.json
│   └── index.html
├── .gitignore
└── README.md
```

## 🛠️ Development

### Running Tests

```bash
# Backend tests
cd backend
pytest

# Frontend tests  
cd frontend
npm test
```

### Code Style

- Backend: Follow PEP 8
- Frontend: ESLint + Prettier configuration included

## 🐛 Troubleshooting

### "LLM not configured" Error

- Ensure `GROQ_API_KEY` is set in `backend/.env`
- Verify API key is valid at https://console.groq.com
- Restart the backend server

### CORS Errors

- Ensure both frontend and backend are running
- Check CORS middleware configuration in `backend/app/main.py`

### Form Not Updating

- Check browser console for errors
- Verify Redux state in React DevTools
- Ensure backend is returning `form_data` in response

## 📄 License

MIT License - See LICENSE file for details

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 💡 Acknowledgments

- Built with [Groq](https://groq.com/) for fast LLM inference
- Powered by `llama-3.3-70b-versatile` model
- UI inspired by modern pharmaceutical CRM systems

---

**Note**: This is an AI-first application. Manual form filling is intentionally disabled - all data entry happens through natural language conversation with the AI assistant.
