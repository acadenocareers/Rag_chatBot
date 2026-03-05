import { NextResponse } from 'next/server'
import { handleQuery } from '@/lib/rag'

export async function POST(req) {
    try {
        const { message } = await req.json()
        if (!message) {
            return NextResponse.json({ error: 'Message is required' }, { status: 400 })
        }

        const response = await handleQuery(message)
        return NextResponse.json({ response })
    } catch (error) {
        console.error('Chat API Error:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
