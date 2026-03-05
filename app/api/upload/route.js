import { NextResponse } from 'next/server'
import { extractTextFromPDF, chunkText } from '@/lib/pdfLoader'
import { saveToIndex } from '@/lib/vectorstore'
import { supabase } from '@/lib/supabase'

export async function POST(req) {
    try {
        const formData = await req.formData()
        const file = formData.get('file')

        if (!file) {
            return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
        }

        if (!supabase) {
            throw new Error('Supabase is not configured. Please add keys to .env.local')
        }

        const bytes = await file.arrayBuffer()
        const buffer = Buffer.from(bytes)

        console.log(`Uploading file: ${file.name}, Size: ${buffer.length} bytes`);

        if (buffer.length < 100) {
            throw new Error('File is too small to be a valid PDF.')
        }

        // 1. Upload to Supabase Storage
        const { data: uploadData, error: uploadError } = await supabase
            .storage
            .from('pdfs')
            .upload(`${Date.now()}_${file.name}`, buffer, {
                contentType: 'application/pdf',
                upsert: true
            })

        if (uploadError) {
            throw new Error(`Supabase Storage Error: ${uploadError.message}`)
        }

        // 2. Process PDF for Text (using buffer directly)
        // Note: extractTextFromPDF needs to be updated to handle buffers if it doesn't
        // For now, assuming it handles buffers or we temporary write to tmp
        const text = await extractTextFromPDF(buffer)
        const chunks = chunkText(text)

        // 3. Index in Supabase DB
        await saveToIndex(chunks, {
            fileName: file.name,
            storagePath: uploadData.path,
            uploadDate: new Date().toISOString()
        })

        return NextResponse.json({ message: 'File uploaded to cloud and indexed successfully' })
    } catch (error) {
        console.error('Upload API Error:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
