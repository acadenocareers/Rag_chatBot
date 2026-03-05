'use client'

import React, { useState, useEffect } from 'react'
import { Upload, FileText, CheckCircle, AlertCircle, Loader2, ArrowLeft, Trash2 } from 'lucide-react'
import Link from 'next/link'

export default function AdminPage() {
    const [file, setFile] = useState(null)
    const [loading, setLoading] = useState(false)
    const [status, setStatus] = useState(null) // { type: 'success' | 'error', message: string }
    const [documents, setDocuments] = useState([])
    const [loadingDocs, setLoadingDocs] = useState(true)
    const [deletingFile, setDeletingFile] = useState(null)

    const fetchDocuments = async () => {
        try {
            const res = await fetch('/api/documents')
            const data = await res.json()
            if (res.ok) {
                setDocuments(data.files || [])
            }
        } catch (error) {
            console.error('Failed to fetch documents', error)
        } finally {
            setLoadingDocs(false)
        }
    }

    useEffect(() => {
        fetchDocuments()
    }, [])

    const handleFileChange = (e) => {
        setFile(e.target.files[0])
        setStatus(null)
    }

    const handleDelete = async (fileName) => {
        if (!confirm(`Are you sure you want to delete ${fileName}?`)) return

        setDeletingFile(fileName)
        setStatus(null)
        try {
            const res = await fetch(`/api/documents?fileName=${encodeURIComponent(fileName)}`, {
                method: 'DELETE'
            })
            if (res.ok) {
                setStatus({ type: 'success', message: `${fileName} deleted successfully!` })
                fetchDocuments()
            } else {
                const data = await res.json()
                setStatus({ type: 'error', message: data.error || 'Delete failed' })
            }
        } catch (error) {
            setStatus({ type: 'error', message: 'An unexpected error occurred during deletion' })
        } finally {
            setDeletingFile(null)
        }
    }

    const handleUpload = async (e) => {
        e.preventDefault()
        if (!file) return

        setLoading(true)
        setStatus(null)

        const formData = new FormData()
        formData.append('file', file)

        try {
            const res = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
            })

            const data = await res.json()

            if (res.ok) {
                setStatus({ type: 'success', message: 'PDF uploaded and indexed successfully!' })
                setFile(null)
                fetchDocuments()
            } else {
                setStatus({ type: 'error', message: data.error || 'Upload failed' })
            }
        } catch (error) {
            setStatus({ type: 'error', message: 'An unexpected error occurred' })
        } finally {
            setLoading(false)
        }
    }

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f8f9fa', padding: '40px 20px' }}>
            <div style={{ maxWidth: '600px', margin: '0 auto', backgroundColor: 'white', padding: '32px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>

                <div style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Link href="/" style={{ color: '#075e54', display: 'flex', alignItems: 'center' }}>
                        <ArrowLeft size={20} />
                    </Link>
                    <h1 style={{ fontSize: '24px', fontWeight: 600, color: '#111b21' }}>Admin Dashboard</h1>
                </div>

                <p style={{ color: '#667781', marginBottom: '32px' }}>
                    Upload new PDF documents to the knowledge base. The chatbot will automatically update its information.
                </p>

                <form onSubmit={handleUpload}>
                    <div
                        style={{
                            border: '2px dashed #e9edef',
                            borderRadius: '8px',
                            padding: '40px',
                            textAlign: 'center',
                            backgroundColor: '#fcfdfd',
                            cursor: 'pointer',
                            marginBottom: '24px'
                        }}
                        onClick={() => document.getElementById('file-upload').click()}
                    >
                        <input
                            id="file-upload"
                            type="file"
                            accept=".pdf"
                            onChange={handleFileChange}
                            style={{ display: 'none' }}
                        />
                        <Upload size={48} color="#128c7e" style={{ marginBottom: '16px' }} />
                        <p style={{ fontWeight: 500 }}>{file ? file.name : 'Click to select a PDF'}</p>
                        <p style={{ fontSize: '13px', color: '#667781' }}>PDF files only, max 10MB</p>
                    </div>

                    <button
                        type="submit"
                        disabled={!file || loading}
                        style={{
                            width: '100%',
                            backgroundColor: '#128c7e',
                            color: 'white',
                            border: 'none',
                            padding: '14px',
                            borderRadius: '8px',
                            fontWeight: 600,
                            fontSize: '16px',
                            cursor: (file && !loading) ? 'pointer' : 'not-allowed',
                            opacity: (file && !loading) ? 1 : 0.7,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px'
                        }}
                    >
                        {loading ? <Loader2 className="animate-spin" size={20} /> : <FileText size={20} />}
                        {loading ? 'Processing...' : 'Upload & Index Document'}
                    </button>
                </form>

                {status && (
                    <div style={{
                        marginTop: '24px',
                        padding: '16px',
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        backgroundColor: status.type === 'success' ? '#e7f7ef' : '#fdeded',
                        color: status.type === 'success' ? '#0a5d34' : '#c62828'
                    }}>
                        {status.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                        <p style={{ fontSize: '14px', fontWeight: 500 }}>{status.message}</p>
                    </div>
                )}

                <div style={{ marginTop: '40px' }}>
                    <h2 style={{ fontSize: '18px', fontWeight: 600, color: '#111b21', marginBottom: '16px' }}>Uploaded Documents</h2>
                    {loadingDocs ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#667781' }}>
                            <Loader2 className="animate-spin" size={16} /> Loading documents...
                        </div>
                    ) : documents.length === 0 ? (
                        <p style={{ color: '#667781', fontSize: '14px' }}>No documents uploaded yet.</p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {documents.map((doc, idx) => (
                                <div key={idx} style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    padding: '16px',
                                    backgroundColor: '#f8f9fa',
                                    borderRadius: '8px',
                                    border: '1px solid #e9edef'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <FileText size={24} color="#128c7e" />
                                        <div>
                                            <p style={{ fontSize: '14px', fontWeight: 500, color: '#111b21' }}>{doc.fileName}</p>
                                            <p style={{ fontSize: '12px', color: '#667781' }}>Uploaded: {new Date(doc.uploadDate).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleDelete(doc.fileName)}
                                        disabled={deletingFile === doc.fileName}
                                        style={{
                                            background: 'none',
                                            border: 'none',
                                            color: '#d32f2f',
                                            cursor: deletingFile === doc.fileName ? 'not-allowed' : 'pointer',
                                            padding: '8px',
                                            opacity: deletingFile === doc.fileName ? 0.5 : 1
                                        }}
                                        title="Delete document"
                                    >
                                        {deletingFile === doc.fileName ? <Loader2 className="animate-spin" size={20} /> : <Trash2 size={20} />}
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
