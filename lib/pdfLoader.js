import fs from 'fs'
import pdf from 'pdf-parse/lib/pdf-parse.js'
import { PDFDocument } from 'pdf-lib'

export async function extractTextFromPDF(dataInput) {
    let dataBuffer = Buffer.isBuffer(dataInput) ? dataInput : fs.readFileSync(dataInput)

    if (!dataBuffer || dataBuffer.length === 0) {
        throw new Error('PDF buffer is empty')
    }

    try {
        // Attempt normal parsing
        const data = await pdf(dataBuffer)
        return data.text || ''
    } catch (error) {
        console.error('Initial PDF parsing failed:', error.message)

        if (error.message.includes('XRef') || error.message.includes('corrupted')) {
            console.log('Attempting to repair PDF XRef table...');
            try {
                // pdf-lib is often more resilient and can "re-save" a broken PDF
                const pdfDoc = await PDFDocument.load(dataBuffer, { ignoreEncryption: true });
                const repairedBytes = await pdfDoc.save();
                const repairedBuffer = Buffer.from(repairedBytes);

                // Try parsing the repaired buffer
                const data = await pdf(repairedBuffer);
                console.log('PDF repaired and parsed successfully!');
                return data.text || '';
            } catch (repairError) {
                console.error('PDF repair failed:', repairError.message);
                throw new Error('This PDF file is severely corrupted or encrypted. Please try "Printing to PDF" on your computer and uploading that version.');
            }
        }
        throw error
    }
}

export function chunkText(text, maxLength = 1000) {
    // Clean text: remove decorative separators like ==== or ---- or ____
    const cleanText = text.replace(/[=\-\*_]{3,}/g, ' ');

    const chunks = []
    let currentChunk = ""

    const sentences = cleanText.split(/[.!?]\s+/)

    for (const sentence of sentences) {
        if ((currentChunk.length + sentence.length) < maxLength) {
            currentChunk += sentence + ". "
        } else {
            chunks.push(currentChunk.trim())
            currentChunk = sentence + ". "
        }
    }

    if (currentChunk) {
        chunks.push(currentChunk.trim())
    }

    return chunks
}
