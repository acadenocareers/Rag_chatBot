import { supabase } from './supabase'

export async function saveToIndex(chunks, metadata) {
    if (!supabase) throw new Error('Supabase client not initialized')
    const entries = chunks.map(chunk => ({
        content: chunk,
        metadata: metadata
    }))

    const { error } = await supabase
        .from('documents_index')
        .insert(entries)

    if (error) throw error
}

export async function searchContext(query, topK = 3) {
    if (!supabase) return []

    // Clean and normalize the query
    const cleanQuery = query.toLowerCase().trim();
    if (!cleanQuery) return [];

    // Split query into keywords
    const keywords = cleanQuery.split(/\s+/).filter(word => word.length > 2);

    // If it's a single long word (like "admissionprocedure"), try to find matches for the whole thing
    if (keywords.length === 0 && cleanQuery.length > 3) {
        keywords.push(cleanQuery);
    }

    if (keywords.length === 0) return [];

    console.log('Searching Supabase with keywords:', keywords);

    let allResults = [];

    // We try the keywords, and also the full query if it's multiple words
    const searchTerms = [...new Set([...keywords, cleanQuery])];

    for (const term of searchTerms) {
        if (term.length < 3) continue;

        const { data: results, error } = await supabase
            .from('documents_index')
            .select('content')
            .ilike('content', `%${term}%`)
            .limit(topK)

        if (!error && results) {
            allResults.push(...results.map(item => item.content));
        }

        if (allResults.length >= topK) break;
    }

    // Remove duplicates
    const uniqueResults = [...new Set(allResults)].slice(0, topK);
    console.log('Final Context found:', uniqueResults.length);

    return uniqueResults;
}

export async function clearIndex() {
    if (!supabase) throw new Error('Supabase client not initialized')
    const { error } = await supabase
        .from('documents_index')
        .delete()
        .neq('id', 0) // delete all

    if (error) throw error
}

export async function getStoredFiles() {
    if (!supabase) return []
    const { data: items, error } = await supabase
        .from('documents_index')
        .select('metadata')

    if (error) return []

    const fileMap = new Map()
    items.forEach(item => {
        if (item.metadata && item.metadata.fileName) {
            if (!fileMap.has(item.metadata.fileName)) {
                fileMap.set(item.metadata.fileName, item.metadata)
            }
        }
    })
    return Array.from(fileMap.values())
}

export async function deleteFromIndex(fileName) {
    if (!supabase) return false
    const { error } = await supabase
        .from('documents_index')
        .delete()
        .filter('metadata->>fileName', 'eq', fileName)

    if (error) {
        console.error('Delete error:', error)
        return false
    }
    return true
}
