import { useState, useRef, useEffect } from 'react';
import API from '../../api';
import { FaRobot, FaPaperPlane, FaTimes, FaComments } from 'react-icons/fa';

export default function Chatbot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        {
            sender: 'bot',
            text: "👋 Hello! I'm your SAMS Assistant. I can help you with:\n\n• Hospital information\n• Doctor availability\n• Appointment guidance\n• General queries\n\nHow can I help you today?",
        },
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || loading) return;

        const userMessage = input.trim();
        setInput('');
        setMessages((prev) => [...prev, { sender: 'user', text: userMessage }]);
        setLoading(true);

        try {
            const res = await API.post('/chat', { message: userMessage });
            setMessages((prev) => [...prev, { sender: 'bot', text: res.data.reply }]);
        } catch (err) {
            setMessages((prev) => [
                ...prev,
                { sender: 'bot', text: '😕 Sorry, I encountered an error. Please try again.' },
            ]);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const quickQuestions = [
        'Hospital timings',
        'Is Dr. Smith available?',
        'How to book appointment?',
        'Emergency contact',
        'Insurance info',
    ];

    return (
        <>
            {/* Floating Button */}
            <button
                className={`chatbot-toggle ${isOpen ? 'active' : ''}`}
                onClick={() => setIsOpen(!isOpen)}
            >
                {isOpen ? <FaTimes /> : <FaComments />}
            </button>

            {/* Chat Window */}
            {isOpen && (
                <div className="chatbot-window">
                    <div className="chatbot-header">
                        <div className="chatbot-header-info">
                            <FaRobot className="chatbot-header-icon" />
                            <div>
                                <h3>SAMS Assistant</h3>
                                <span className="online-status">● Online</span>
                            </div>
                        </div>
                        <button className="chatbot-close" onClick={() => setIsOpen(false)}>
                            <FaTimes />
                        </button>
                    </div>

                    <div className="chatbot-messages">
                        {messages.map((msg, i) => (
                            <div key={i} className={`chat-message ${msg.sender}`}>
                                {msg.sender === 'bot' && <FaRobot className="bot-avatar" />}
                                <div className="message-bubble">
                                    {msg.text.split('\n').map((line, j) => (
                                        <span key={j}>
                                            {line}
                                            {j < msg.text.split('\n').length - 1 && <br />}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        ))}
                        {loading && (
                            <div className="chat-message bot">
                                <FaRobot className="bot-avatar" />
                                <div className="message-bubble typing">
                                    <span className="dot" />
                                    <span className="dot" />
                                    <span className="dot" />
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Quick Questions */}
                    {messages.length <= 1 && (
                        <div className="quick-questions">
                            {quickQuestions.map((q) => (
                                <button
                                    key={q}
                                    className="quick-q-btn"
                                    onClick={() => {
                                        setInput(q);
                                        setTimeout(() => {
                                            setInput('');
                                            setMessages((prev) => [...prev, { sender: 'user', text: q }]);
                                            setLoading(true);
                                            API.post('/chat', { message: q })
                                                .then((res) => {
                                                    setMessages((prev) => [...prev, { sender: 'bot', text: res.data.reply }]);
                                                })
                                                .catch(() => {
                                                    setMessages((prev) => [
                                                        ...prev,
                                                        { sender: 'bot', text: '😕 Sorry, something went wrong.' },
                                                    ]);
                                                })
                                                .finally(() => setLoading(false));
                                        }, 100);
                                    }}
                                >
                                    {q}
                                </button>
                            ))}
                        </div>
                    )}

                    <div className="chatbot-input">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyPress}
                            placeholder="Type your message..."
                            disabled={loading}
                        />
                        <button onClick={handleSend} disabled={!input.trim() || loading}>
                            <FaPaperPlane />
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}
