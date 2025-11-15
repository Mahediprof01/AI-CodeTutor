# AI-CodeTutor 🚀

AI-powered coding tutor and debugging assistant using DeepSeek's language model.

## Features ✨

- 📝 Code Explanation - Step-by-step code walkthroughs
- 🐛 Bug Detection - Find and fix code issues
- ⚡ Code Optimization - Performance improvements
- 🔄 Code Rewriting - Best practices version
- 💬 Programming Q&A - Answer any coding questions
- 📁 File Upload - Multiple file type support
- 🎨 Modern UI - Clean TailwindCSS interface
- 🔥 Long Context - Handle large files

## Tech Stack 🛠️

**Frontend:** Next.js 14, TypeScript, TailwindCSS, Monaco Editor, Axios

**Backend:** FastAPI, Python 3.8+, OpenAI SDK, CORS

**AI Model:** DeepSeek Chat V3.1 (OpenRouter API)

## Project Structure 📁

```
deepseek-codetutor/
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx
│   │   │   ├── layout.tsx
│   │   │   ├── globals.css
│   │   │   └── api/analyze/route.ts
│   │   └── components/CodeTutor.tsx
│   └── package.json
└── README.md
```

## Prerequisites 📋

- Node.js 18+ and npm
- Python 3.8+
- DeepSeek API key (OpenRouter)

## Installation & Setup 🚀

### Backend Setup

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

### Frontend Setup

```bash
cd ../frontend
npm install
```

## Running the Application 🏃

### Start Backend (Terminal 1)

```bash
cd backend
venv\Scripts\activate
python -m uvicorn main:app --reload --port 8000
```

### Start Frontend (Terminal 2)

```bash
cd frontend
npm run dev
```

Access at `http://localhost:3000`

## Usage 📖

1. Navigate to `http://localhost:3000`
2. Paste code or upload a file
3. Select a task (Explain, Debug, Optimize, Rewrite, Question)
4. Click "Run Analysis"
5. View results in the analysis panel

## API Endpoints 🔌

**POST `/analyze`** - Analyze code with AI

Request:
```json
{
  "task": "explain|debug|optimize|rewrite|question",
  "code": "your code here",
  "filename": "optional_filename.py"
}
```

Response:
```json
{
  "result": "AI analysis",
  "task": "explain",
  "tokens_used": 1234
}
```

## Environment Variables 🔐

**Backend (.env)**
```
DEEPSEEK_API_KEY=your_key_here
```

**Frontend (.env.local)**
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Deployment 🌐

**Backend** - Railway, Render, Heroku
```bash
uvicorn main:app --host 0.0.0.0 --port $PORT
```

**Frontend** - Vercel, Netlify
- Set `NEXT_PUBLIC_API_URL` environment variable
- Deploy via Git integration

## Troubleshooting 🔧

**Port Conflicts**
```bash
uvicorn main:app --port 8001
npm run dev -- -p 3001
```

**API Key Issues** - Ensure .env file is in backend directory and app is restarted

**CORS Errors** - Check backend CORS configuration includes your frontend URL

## Features to Add (Future) 💡

- Save analysis history
- Code diff view
- Export as PDF/Markdown
- Multi-file projects
- User authentication
- Code sandbox execution
- Custom themes

## License 📄

MIT License

## Support 💬

For issues and questions, please open an issue on GitHub.

---

Built with DeepSeek AI, Next.js, and FastAPI
