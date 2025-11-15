'use client'

import { useState, useRef } from 'react'
import Editor from '@monaco-editor/react'
import axios from 'axios'

type Task = 'explain' | 'debug' | 'optimize' | 'rewrite' | 'question'

interface AnalyzeResponse {
  result: string
  task: string
  tokens_used?: number
}

// Outlined Icon Components
const ExplainIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
)

const BugIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
)

const OptimizeIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
  </svg>
)

const RewriteIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
  </svg>
)

const QuestionIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
)

const ClearIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
)

const ExampleIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
  </svg>
)

const AnalyzeIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
  </svg>
)

const LoaderSpinner = () => (
  <div className="flex flex-col items-center justify-center h-full">
    <div className="relative w-20 h-20 mb-6">
      <div className="absolute inset-0 border-4 border-transparent border-t-cyan-400 border-r-cyan-400 rounded-full animate-spin"></div>
      <div className="absolute inset-2 border-4 border-transparent border-b-purple-400 border-l-purple-400 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
      <div className="absolute inset-4 bg-gradient-to-br from-cyan-500 to-purple-600 rounded-full opacity-20"></div>
      <div className="absolute inset-7 bg-gradient-to-br from-cyan-400 to-purple-500 rounded-full"></div>
    </div>
    <p className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 font-semibold text-lg">
      Analyzing with AI CodeTutor...
    </p>
  </div>
)

export default function CodeTutor() {
  const [code, setCode] = useState<string>('# Paste your code here or upload a file\n\ndef fibonacci(n):\n    if n <= 1:\n        return n\n    return fibonacci(n-1) + fibonacci(n-2)\n\nprint(fibonacci(10))')
  const [task, setTask] = useState<Task>('explain')
  const [result, setResult] = useState<string>('')
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string>('')
  const [filename, setFilename] = useState<string>('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const tasks = [
    { value: 'explain', label: 'Explain Code', icon: ExplainIcon, description: 'Get detailed explanation' },
    { value: 'debug', label: 'Find Bugs', icon: BugIcon, description: 'Identify and fix issues' },
    { value: 'optimize', label: 'Optimize Code', icon: OptimizeIcon, description: 'Improve performance' },
    { value: 'rewrite', label: 'Rewrite Code', icon: RewriteIcon, description: 'Best practices version' },
    { value: 'question', label: 'Ask Question', icon: QuestionIcon, description: 'Programming Q&A' },
  ]

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setFilename(file.name)
    const reader = new FileReader()
    
    reader.onload = (e) => {
      const content = e.target?.result as string
      setCode(content)
    }
    
    reader.readAsText(file)
  }

  const handleAnalyze = async () => {
    if (!code.trim()) {
      setError('Please enter some code to analyze')
      return
    }

    setLoading(true)
    setError('')
    setResult('')

    try {
      const response = await axios.post<AnalyzeResponse>('/api/analyze', {
        task,
        code,
        filename: filename || undefined,
      })

      setResult(response.data.result)
      
      if (response.data.tokens_used) {
        console.log(`Tokens used: ${response.data.tokens_used}`)
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || err.message || 'An error occurred'
      setError(errorMessage)
      console.error('Error analyzing code:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleClear = () => {
    setCode('')
    setResult('')
    setError('')
    setFilename('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleExample = () => {
    const examples = {
      explain: '# Python example\ndef quicksort(arr):\n    if len(arr) <= 1:\n        return arr\n    pivot = arr[len(arr) // 2]\n    left = [x for x in arr if x < pivot]\n    middle = [x for x in arr if x == pivot]\n    right = [x for x in arr if x > pivot]\n    return quicksort(left) + middle + quicksort(right)\n\nprint(quicksort([3,6,8,10,1,2,1]))',
      debug: '// JavaScript with a bug\nfunction calculateTotal(items) {\n    let total = 0;\n    for (let i = 0; i <= items.length; i++) {\n        total += items[i].price;\n    }\n    return total;\n}\n\nconst items = [{price: 10}, {price: 20}];\nconsole.log(calculateTotal(items));',
      optimize: '# Python code to optimize\nnumbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]\nresult = []\nfor num in numbers:\n    if num % 2 == 0:\n        result.append(num * num)\nprint(result)',
      rewrite: '// JavaScript to rewrite\nvar data = [];\nfunction addItem(item) {\n    data.push(item);\n}\nfunction removeItem(item) {\n    for (var i = 0; i < data.length; i++) {\n        if (data[i] == item) {\n            data.splice(i, 1);\n        }\n    }\n}\nfunction getItems() {\n    return data;\n}',
      question: 'What is the difference between async/await and Promises in JavaScript? When should I use each?',
    }
    setCode(examples[task])
    setFilename('')
  }

  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-black">
      <div className="text-center py-12 px-4 border-b border-slate-800">
        <h1 className="text-6xl font-bold bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent mb-4">
          AI CodeTutor
        </h1>
        <p className="text-slate-400 text-lg font-light tracking-wide">
          Premium AI-Powered Coding Assistant • Explain • Debug • Optimize • Rewrite
        </p>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-7xl w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-2xl p-6 border border-slate-700 hover:border-slate-600 transition-colors">
            <div className="mb-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">Code Input</h2>
                <div className="flex gap-2">
                  <button
                    onClick={handleExample}
                    className="px-3 py-1.5 text-sm bg-slate-700 hover:bg-slate-600 text-slate-300 hover:text-cyan-400 rounded-lg transition-colors border border-slate-600 hover:border-cyan-400 flex items-center gap-1"
                  >
                    <ExampleIcon />
                    Example
                  </button>
                  <button
                    onClick={handleClear}
                    className="px-3 py-1.5 text-sm bg-red-500/20 hover:bg-red-500/30 text-red-400 hover:text-red-300 rounded-lg transition-colors border border-red-500/50 hover:border-red-400 flex items-center gap-1"
                  >
                    <ClearIcon />
                    Clear
                  </button>
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Upload File (Optional)
                </label>
                <div className="flex gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".txt,.py,.js,.java,.cpp,.c,.ts,.jsx,.tsx,.go,.rs,.php,.rb,.swift,.kt,.html,.css,.sql"
                    onChange={handleFileUpload}
                    className="flex-1 text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-gradient-to-r file:from-cyan-500 file:to-blue-600 file:text-white hover:file:from-cyan-600 hover:file:to-blue-700 cursor-pointer"
                  />
                </div>
                {filename && (
                  <p className="mt-2 text-sm text-cyan-400">
                    📄 Loaded: <span className="font-medium">{filename}</span>
                  </p>
                )}
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Select Task
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {tasks.map((t) => {
                    const IconComponent = t.icon
                    return (
                      <button
                        key={t.value}
                        onClick={() => setTask(t.value as Task)}
                        className={`p-3 rounded-xl border-2 text-left transition-all flex items-start gap-3 ${
                          task === t.value
                            ? 'border-cyan-500/50 bg-gradient-to-r from-cyan-500/20 to-purple-500/20'
                            : 'border-slate-700 bg-slate-800/50 hover:border-slate-600 hover:bg-slate-800'
                        }`}
                      >
                        <div className={`mt-0.5 ${task === t.value ? 'text-cyan-400' : 'text-slate-400'}`}>
                          <IconComponent />
                        </div>
                        <div>
                          <div className={`font-medium ${task === t.value ? 'text-cyan-400' : 'text-slate-200'}`}>
                            {t.label}
                          </div>
                          <div className="text-xs text-slate-500">{t.description}</div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              <button
                onClick={handleAnalyze}
                disabled={loading}
                className={`w-full py-3 px-6 rounded-xl font-semibold text-white transition-all flex items-center justify-center gap-2 ${
                  loading
                    ? 'bg-slate-700 cursor-not-allowed opacity-50'
                    : 'bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-600 hover:to-purple-700 shadow-lg hover:shadow-xl shadow-cyan-500/20 hover:shadow-cyan-500/40'
                }`}
              >
                <AnalyzeIcon />
                {loading ? 'Analyzing...' : 'Run Analysis'}
              </button>
            </div>

            <div className="monaco-editor-container border border-slate-700 rounded-xl overflow-hidden" style={{ height: '400px' }}>
              <Editor
                height="400px"
                defaultLanguage="python"
                theme="vs-dark"
                value={code}
                onChange={(value) => setCode(value || '')}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  lineNumbers: 'on',
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  tabSize: 2,
                }}
              />
            </div>
          </div>

          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-2xl p-6 border border-slate-700 hover:border-slate-600 transition-colors">
            <h2 className="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 mb-4">AI Analysis</h2>
            
            <div className="bg-slate-900/50 rounded-xl p-4 min-h-[600px] max-h-[600px] overflow-y-auto border border-slate-700">
              {loading && <LoaderSpinner />}

              {error && (
                <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">⚠️</span>
                    <div>
                      <h3 className="font-semibold text-red-400 mb-1">Error</h3>
                      <p className="text-red-300">{error}</p>
                    </div>
                  </div>
                </div>
              )}

              {result && !loading && (
                <div className="text-slate-200 leading-relaxed whitespace-pre-wrap">
                  {result}
                </div>
              )}

              {!loading && !error && !result && (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <div className="mb-6">
                    <div className="relative w-16 h-16 mx-auto">
                      <div className="absolute inset-0 bg-gradient-to-br from-cyan-400 to-purple-500 rounded-full opacity-30 blur-lg"></div>
                      <div className="absolute inset-0 flex items-center justify-center text-2xl">💡</div>
                    </div>
                  </div>
                  <h3 className="text-xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 mb-2">
                    Ready to Analyze
                  </h3>
                  <p className="text-slate-400 max-w-md">
                    Enter your code, select a task, and click "Run Analysis" to get
                    AI-powered insights, debugging help, optimizations, and more!
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
