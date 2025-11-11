import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { ChatMessage, GroundingChunk } from '../types';

const ChatTutor: React.FC = () => {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage: ChatMessage = { role: 'user', parts: [{ text: input }] };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);
        setError(null);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: input,
                config: {
                    tools: [{ googleSearch: {} }],
                },
            });

            const modelMessage: ChatMessage = {
                role: 'model',
                parts: [{ text: response.text }],
                grounding: response.candidates?.[0]?.groundingMetadata?.groundingChunks as GroundingChunk[] ?? [],
            };
            setMessages(prev => [...prev, modelMessage]);
        } catch (e) {
            const errorMsg = e instanceof Error ? e.message : "An unknown error occurred.";
            setError(`Failed to get response: ${errorMsg}`);
            setMessages(prev => [...prev, { role: 'model', parts: [{ text: `Sorry, I encountered an error: ${errorMsg}` }] }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-gray-900 p-4 sm:p-6 lg:p-8">
            <header className="mb-4">
                <h2 className="text-2xl font-bold text-white">Chat Tutor</h2>
                <p className="text-gray-400">Ask me anything! I can access up-to-date information to help you learn.</p>
            </header>

            <div className="flex-1 overflow-y-auto bg-gray-800 rounded-lg p-4 custom-scrollbar">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} mb-4`}>
                        <div className={`max-w-xl p-4 rounded-xl ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-200'}`}>
                            <p className="whitespace-pre-wrap">{msg.parts[0].text}</p>
                            {msg.grounding && msg.grounding.length > 0 && (
                                <div className="mt-3 pt-3 border-t border-gray-600">
                                    <h4 className="text-xs font-semibold text-gray-400 mb-1">Sources:</h4>
                                    <ul className="text-xs list-disc list-inside">
                                        {msg.grounding.map((chunk, i) => (
                                            chunk.web?.uri && <li key={i}><a href={chunk.web.uri} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">{chunk.web.title || chunk.web.uri}</a></li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start mb-4">
                        <div className="max-w-xl p-4 rounded-xl bg-gray-700 text-gray-200">
                            <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                                <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse delay-200"></div>
                                <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse delay-400"></div>
                            </div>
                        </div>
                    </div>
                )}
                {error && <div className="text-red-400 p-2 text-center">{error}</div>}
                <div ref={messagesEndRef} />
            </div>

            <div className="mt-6">
                <div className="flex items-center bg-gray-800 rounded-lg p-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Type your message..."
                        className="flex-1 bg-transparent border-none focus:ring-0 text-white placeholder-gray-500"
                        disabled={isLoading}
                    />
                    <button
                        onClick={handleSend}
                        disabled={isLoading || !input.trim()}
                        className="ml-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
                    >
                       {isLoading ? 'Sending...' : 'Send'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ChatTutor;
