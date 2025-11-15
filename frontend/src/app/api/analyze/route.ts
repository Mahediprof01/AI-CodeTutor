import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate request
    if (!body.code || !body.task) {
      return NextResponse.json(
        { error: 'Missing required fields: code and task' },
        { status: 400 }
      )
    }

    // Forward request to FastAPI backend
    const response = await axios.post(`${API_URL}/analyze`, {
      task: body.task,
      code: body.code,
      filename: body.filename || null,
    })

    return NextResponse.json(response.data)
  } catch (error: any) {
    console.error('Error calling backend API:', error)
    
    if (error.response) {
      // Backend returned an error
      return NextResponse.json(
        { error: error.response.data.detail || 'Backend error occurred' },
        { status: error.response.status }
      )
    } else if (error.request) {
      // Request was made but no response received
      return NextResponse.json(
        { error: 'Unable to connect to backend. Please ensure the backend is running.' },
        { status: 503 }
      )
    } else {
      // Something else happened
      return NextResponse.json(
        { error: 'An unexpected error occurred' },
        { status: 500 }
      )
    }
  }
}
