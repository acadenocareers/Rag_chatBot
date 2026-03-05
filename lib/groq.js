import Groq from 'groq-sdk'

let groq = null;

function getGroqClient() {
    if (groq) return groq;

    const rawEnvKey = process.env.GROQ_API_KEY;
    let apiKey = (rawEnvKey || '').trim().replace(/^["']|["']$/g, '').trim();

    // Fix for common environment issues where the key might be prefixed with the variable name
    if (apiKey.startsWith('GROQ_API_KEY=')) {
        apiKey = apiKey.substring('GROQ_API_KEY='.length).trim();
    }

    // Remove any potential quotes again just in case
    apiKey = apiKey.replace(/^["']|["']$/g, '').trim();

    if (!apiKey) {
        throw new Error('GROQ_API_KEY is missing');
    }

    groq = new Groq({
        apiKey: apiKey,
    });
    return groq;
}

export async function getChatResponse(messages) {
    try {
        const client = getGroqClient();
        const chatCompletion = await client.chat.completions.create({
            messages: messages,
            model: 'llama-3.1-8b-instant',
            temperature: 0.7,
            max_tokens: 1024,
            top_p: 1,
            stream: false,
        })

        return chatCompletion.choices[0]?.message?.content || ''
    } catch (error) {
        console.error('Groq API Error:', error);
        throw error
    }
}
