import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Bot } from 'lucide-react';

const INITIAL_MESSAGE = {
    id: 1,
    text: "Hello! Welcome to Li Rui Systems Limited. I'm your virtual construction assistant. How can I help you today?",
    sender: 'bot',
    timestamp: new Date()
};

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const ChatBot = ({ isOpen, onClose }) => {
    const [messages, setMessages] = useState([INITIAL_MESSAGE]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = {
            id: Date.now(),
            text: input,
            sender: 'user',
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsTyping(true);

        try {
            const response = await fetch(`${API_URL}/api/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: userMsg.text })
            });

            if (!response.ok) {
                throw new Error(`Server error: ${response.status}`);
            }

            const data = await response.json();

            setMessages(prev => [...prev, {
                id: Date.now() + 1,
                text: data.response,
                sender: 'bot',
                timestamp: new Date()
            }]);
        } catch (error) {
            console.error("Error connecting to bot backend:", error);
            setMessages(prev => [...prev, {
                id: Date.now() + 1,
                text: "I'm having trouble connecting to the server. Please try again later.",
                sender: 'bot',
                timestamp: new Date()
            }]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    transition={{ duration: 0.3, type: "spring", stiffness: 300, damping: 25 }}
                    className="chat-widget"
                >
                    {/* Header */}
                    <div className="chat-header">
                        <div className="flex items-center gap-3">
                            <div className="bot-avatar">
                                <Bot size={24} />
                            </div>
                            <div>
                                <h3 style={{ fontWeight: 600, color: '#fff' }}>Li Rui Assistant</h3>
                                <p style={{ fontSize: '12px', color: 'var(--success)', display: 'flex', alignItems: 'center' }}>
                                    <span className="status-indicator"></span>
                                    Online
                                </p>
                            </div>
                        </div>
                        <button onClick={onClose} className="close-btn">
                            <X size={20} />
                        </button>
                    </div>

                    {/* Messages */}
                    <div className="chat-messages">
                        {messages.map((msg) => (
                            <div
                                key={msg.id}
                                className={`message ${msg.sender}`}
                            >
                                <div className="message-bubble">
                                    {msg.text}
                                    <span className="message-time">
                                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                            </div>
                        ))}
                        {isTyping && (
                            <div className="message bot">
                                <div className="message-bubble typing-indicator">
                                    <div className="dot"></div>
                                    <div className="dot"></div>
                                    <div className="dot"></div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input */}
                    <div className="chat-input-area">
                        <form onSubmit={handleSend} className="chat-form">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Type a message..."
                                className="chat-input"
                            />
                            <button
                                type="submit"
                                disabled={!input.trim()}
                                className="send-btn"
                            >
                                <Send size={20} />
                            </button>
                        </form>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default ChatBot;
