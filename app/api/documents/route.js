import { NextResponse } from 'next/server'
import { getStoredFiles, deleteFromIndex } from '@/lib/vectorstore'
import { supabase } from '@/lib/supabase'

export async function GET() {
    try {
        const files = await getStoredFiles()
        return NextResponse.json({ files })
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch documents' }, { status: 500 })
    }
}

export async function DELETE(req) {
    try {
        const { searchParams } = new URL(req.url)
        const fileName = searchParams.get('fileName')

        if (!fileName) {
            return NextResponse.json({ error: 'Filename is required' }, { status: 400 })
        }

        if (!supabase) {
            throw new Error('Supabase is not configured')
        }

        // 1. Get storage path from index
        const { data: docs } = await supabase
            .from('documents_index')
            .select('metadata')
            .filter('metadata->>fileName', 'eq', fileName)
            .limit(1)

        const storagePath = docs?.[0]?.metadata?.storagePath

        // 2. Delete from vector store index
        await deleteFromIndex(fileName)

        // 3. Delete from Supabase Storage
        if (storagePath) {
            await supabase.storage.from('pdfs').remove([storagePath])
        }

        return NextResponse.json({
            success: true,
            message: 'Document deleted from cloud successfully'
        })
    } catch (error) {
        console.error('Delete Document Error:', error)
        return NextResponse.json({ error: 'Failed to delete document' }, { status: 500 })
    }
}
