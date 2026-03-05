'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Send, MoreVertical, Search, Paperclip, Smile, ArrowLeft, Dot } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs) {
    return twMerge(clsx(inputs))
}

const INITIAL_MESSAGES = [
    { id: 1, text: "Hi there! Welcome to Acadeno Technologies. How can I help you today?", sender: 'bot', time: '10:00 AM' },
]

export default function ChatPage() {
    const [messages, setMessages] = useState(INITIAL_MESSAGES)
    const [input, setInput] = useState('')
    const [isTyping, setIsTyping] = useState(false)
    const messagesEndRef = useRef(null)

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages])

    const handleSend = async (e) => {
        e.preventDefault()
        if (!input.trim()) return

        const userMsg = {
            id: Date.now(),
            text: input,
            sender: 'user',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }

        setMessages(prev => [...prev, userMsg])
        setInput('')
        setIsTyping(true)

        try {
            // TODO: Replace with actual API call to RAG system
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: input })
            })

            const data = await response.json()

            const botMsg = {
                id: Date.now() + 1,
                text: data.response || "I'm sorry, I couldn't process that.",
                sender: 'bot',
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }
            setMessages(prev => [...prev, botMsg])
        } catch (error) {
            console.error("Chat error:", error)
        } finally {
            setIsTyping(false)
        }
    }

    return (
        <div id="chat-container">
            {/* Header */}
            <header style={{ backgroundColor: 'var(--wa-teal)', color: 'white', padding: '10px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <ArrowLeft size={20} />
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#eee', overflow: 'hidden' }}>
                        <img src="https://ui-avatars.com/api/?name=Acadeno+Tech&background=075e54&color=fff" alt="Acadeno" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                    <div>
                        <h1 style={{ fontSize: '16px', fontWeight: 600 }}>Acadeno Tech Support</h1>
                        <div style={{ fontSize: '12px', opacity: 0.9, display: 'flex', alignItems: 'center' }}>
                            Online
                        </div>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '20px' }}>
                    <Search size={20} />
                    <MoreVertical size={20} />
                </div>
            </header>

            {/* Chat Area */}
            <main style={{ flex: 1, overflowY: 'auto', padding: '16px', backgroundImage: 'url("https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png")', backgroundSize: 'contain', backgroundAttachment: 'fixed' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {messages.map((msg) => (
                        <motion.div
                            key={msg.id}
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ duration: 0.2 }}
                            style={{
                                alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                                backgroundColor: msg.sender === 'user' ? 'var(--wa-bubble-sent)' : 'var(--wa-bubble-received)',
                                padding: '8px 12px',
                                borderRadius: '8px',
                                maxWidth: '85%',
                                position: 'relative',
                                boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                                borderTopRightRadius: msg.sender === 'user' ? '0' : '8px',
                                borderTopLeftRadius: msg.sender === 'bot' ? '0' : '8px',
                            }}
                        >
                            <p style={{ fontSize: '14.5px', color: 'var(--wa-text-main)', lineHeight: '1.4', whiteSpace: 'pre-wrap' }}>{msg.text}</p>
                            <div style={{ textAlign: 'right', fontSize: '11px', color: 'var(--wa-text-secondary)', marginTop: '4px' }}>
                                {msg.time}
                            </div>
                        </motion.div>
                    ))}
                    {isTyping && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            style={{ alignSelf: 'flex-start', backgroundColor: 'var(--wa-bubble-received)', padding: '8px 12px', borderRadius: '8px', borderTopLeftRadius: 0 }}
                        >
                            <span style={{ fontSize: '12px', color: 'var(--wa-text-secondary)' }}>Acadeno is typing...</span>
                        </motion.div>
                    )}
                    <div ref={messagesEndRef} />
                </div>
            </main>

            {/* Input Area */}
            <footer style={{ padding: '8px 12px', display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#f0f2f5' }}>
                <div style={{ display: 'flex', flex: 1, alignItems: 'center', backgroundColor: 'white', borderRadius: '24px', padding: '0 12px' }}>
                    <Smile size={24} color="#667781" style={{ cursor: 'pointer' }} />
                    <input
                        type="text"
                        placeholder="Type a message"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend(e)}
                        style={{
                            flex: 1,
                            border: 'none',
                            padding: '10px 12px',
                            fontSize: '15px',
                            outline: 'none',
                            backgroundColor: 'transparent'
                        }}
                    />
                    <Paperclip size={22} color="#667781" style={{ cursor: 'pointer', transform: 'rotate(45deg)' }} />
                </div>
                <button
                    onClick={handleSend}
                    style={{
                        backgroundColor: 'var(--wa-teal)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '50%',
                        width: '45px',
                        height: '45px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.2)'
                    }}
                >
                    <Send size={20} fill="currentColor" />
                </button>
            </footer>
        </div>
    )
}
