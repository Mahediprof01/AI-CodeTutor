from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import os
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="DeepSeek CodeTutor API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=os.getenv("DEEPSEEK_API_KEY")
)

class AnalyzeRequest(BaseModel):
    task: str
    code: str
    filename: Optional[str] = None

class AnalyzeResponse(BaseModel):
    result: str
    task: str
    tokens_used: Optional[int] = None

PROMPTS = {
    "explain": """You are an expert programming tutor. Analyze the following code and provide a detailed, step-by-step explanation.

Code to explain:
```{language}
{code}
```

Please provide:
1. Overview of what the code does
2. Line-by-line or block-by-block explanation
3. Key concepts and programming patterns used
4. Any important details or nuances

Be thorough but clear, as if teaching a student.""",

    "debug": """You are an expert debugger. Analyze the following code and identify any bugs, errors, or potential issues.

Code to debug:
```{language}
{code}
```

Please provide:
1. List of bugs/errors found (if any)
2. Explanation of why each is a problem
3. Corrected code with fixes applied
4. Best practices to avoid similar issues

If no bugs are found, mention that and suggest potential edge cases to consider.""",

    "optimize": """You are a code optimization expert. Analyze the following code and suggest improvements for performance, readability, and best practices.

Code to optimize:
```{language}
{code}
```

Please provide:
1. Current issues or inefficiencies
2. Specific optimization suggestions
3. Improved version of the code
4. Explanation of the benefits of each optimization
5. Trade-offs (if any)""",

    "rewrite": """You are a senior software engineer. Rewrite the following code using best practices, modern patterns, and optimal design.

Original code:
```{language}
{code}
```

Please provide:
1. Completely rewritten version of the code
2. Explanation of improvements made
3. Design patterns or principles applied
4. Why the new version is better
5. Any additional recommendations""",

    "question": """You are a helpful programming expert. Answer the following programming question or provide guidance:

Question/Code:
{code}

Please provide:
1. Clear and comprehensive answer
2. Code examples if relevant
3. Best practices and recommendations
4. Additional resources or concepts to explore"""
}

def get_language_from_filename(filename: Optional[str]) -> str:
    if not filename:
        return ""
    
    ext_map = {
        ".py": "python",
        ".js": "javascript",
        ".ts": "typescript",
        ".jsx": "javascript",
        ".tsx": "typescript",
        ".java": "java",
        ".cpp": "cpp",
        ".c": "c",
        ".cs": "csharp",
        ".go": "go",
        ".rs": "rust",
        ".php": "php",
        ".rb": "ruby",
        ".swift": "swift",
        ".kt": "kotlin",
        ".html": "html",
        ".css": "css",
        ".sql": "sql",
    }
    
    ext = os.path.splitext(filename)[1].lower()
    return ext_map.get(ext, "")

def create_prompt(task: str, code: str, filename: Optional[str]) -> str:
    language = get_language_from_filename(filename)
    
    if task not in PROMPTS:
        raise ValueError(f"Invalid task: {task}")
    
    return PROMPTS[task].format(code=code, language=language)

@app.get("/")
async def root():
    return {
        "message": "DeepSeek CodeTutor API",
        "version": "1.0.0",
        "endpoints": {
            "/analyze": "POST - Analyze code with AI",
            "/health": "GET - Health check"
        }
    }

@app.get("/health")
async def health():
    return {"status": "healthy"}

@app.post("/analyze", response_model=AnalyzeResponse)
async def analyze_code(request: AnalyzeRequest):
    valid_tasks = ["explain", "debug", "optimize", "rewrite", "question"]
    if request.task not in valid_tasks:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid task. Must be one of: {', '.join(valid_tasks)}"
        )
    if not request.code or len(request.code.strip()) == 0:
        raise HTTPException(
            status_code=400,
            detail="Code cannot be empty"
        )
    
    try:
        prompt = create_prompt(request.task, request.code, request.filename)
        response = client.chat.completions.create(
            model="deepseek/deepseek-chat",
            messages=[
                {
                    "role": "system",
                    "content": "You are an expert programming tutor and code analyst. Provide clear, detailed, and helpful responses."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.7,
            max_tokens=4000,
        )
        result = response.choices[0].message.content
        tokens_used = response.usage.total_tokens if response.usage else None
        
        return AnalyzeResponse(
            result=result,
            task=request.task,
            tokens_used=tokens_used
        )
    
    except Exception as e:
        print(f"Error calling DeepSeek API: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Error analyzing code: {str(e)}"
        )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
