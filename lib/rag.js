import { searchContext } from './vectorstore'
import { getChatResponse } from './groq'

export async function handleQuery(query) {
    console.log('--- RAG QUERY START ---')
    console.log('User Query:', query)
    const context = await searchContext(query)
    console.log('Retrieved Context Count:', context.length)
    if (context.length > 0) {
        console.log('First context snippet:', context[0].substring(0, 100) + '...')
    }

    const contextString = context.length > 0
        ? context.join('\n\n')
        : "No specific information found in the documents."

    const messages = [
        {
            role: 'system',
            content: `You are the official Acadeno Tech Support assistant for Acadeno Technologies. 
       Use the retrieved context to answer the user's question accurately.
       
       CRITICAL RULES:
       - DO NOT use decorative separators like "====" or "----".
       - DO NOT use unneeded characters or symbols.
       - Keep the response clean, professional, and directly to the point.
       - If the information is not in the context, politely say you don't have that specific detail.
       
       Context:
       ${contextString}
       
       Formatting Requirements:
       - Use Bold for headings but avoid large decorative headers.
       - Use clean lists with "1." or "-" starting on new lines.
       - Ensure pricing and numbers are clearly readable.`
        },
        { role: 'user', content: query }
    ]

    return await getChatResponse(messages)
}
