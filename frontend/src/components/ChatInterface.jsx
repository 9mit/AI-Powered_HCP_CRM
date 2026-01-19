import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { sendMessage, addMessage } from '../store/chatSlice';
import { Send, Bot, User, Loader2 } from 'lucide-react';

const ChatInterface = () => {
    const dispatch = useDispatch();
    const { messages, status } = useSelector((state) => state.chat);
    const [input, setInput] = useState('');
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        dispatch(addMessage({ role: 'user', content: input }));
        dispatch(sendMessage({ message: input, threadId: 'session-1' }));
        setInput('');
    };

    return (
        <div className="chat-container">
            <div className="chat-messages">
                {messages.map((msg, idx) => (
                    <div key={idx} className={`message ${msg.role}`} style={
                        msg.content.includes("⚠️ Compliance Alert") ? {
                            border: '1px solid #ef4444',
                            backgroundColor: '#fef2f2',
                            borderRadius: '0.5rem',
                            padding: '0.5rem 0.25rem'
                        } : {}
                    }>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            marginBottom: '0.375rem',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            color: msg.content.includes("⚠️ Compliance Alert") ? '#dc2626' : (msg.role === 'ai' ? 'var(--text-muted)' : 'rgba(255,255,255,0.9)')
                        }}>
                            {msg.role === 'ai' ? (
                                <>
                                    <Bot size={14} />
                                    <span>AI Assistant</span>
                                </>
                            ) : (
                                <>
                                    <User size={14} />
                                    <span>You</span>
                                </>
                            )}
                        </div>
                        <div style={{
                            fontSize: '0.9375rem',
                            lineHeight: '1.6',
                            whiteSpace: 'pre-wrap',
                            color: msg.content.includes("⚠️ Compliance Alert") ? '#b91c1c' : 'inherit'
                        }}>
                            {msg.content}
                        </div>
                    </div>
                ))}
                {status === 'loading' && (
                    <div className="message ai">
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            color: 'var(--text-muted)',
                            fontSize: '0.875rem'
                        }}>
                            <Loader2 className="animate-spin" size={16} />
                            <span>AI is thinking...</span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <form
                onSubmit={handleSend}
                style={{
                    padding: '1rem 1.25rem',
                    borderTop: '1px solid var(--border)',
                    background: 'white'
                }}
            >
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-end' }}>
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Type your message (e.g., 'I met Dr. Smith and discussed CardioMed...')"
                        disabled={status === 'loading'}
                        style={{
                            flex: 1,
                            resize: 'none',
                            minHeight: '42px',
                            maxHeight: '120px'
                        }}
                    />
                    <button
                        type="submit"
                        className="btn-primary"
                        disabled={status === 'loading' || !input.trim()}
                        style={{
                            minWidth: '42px',
                            height: '42px',
                            padding: '0.625rem'
                        }}
                    >
                        <Send size={18} />
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ChatInterface;
