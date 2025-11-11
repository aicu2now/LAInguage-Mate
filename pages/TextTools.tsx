import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';

type Task = 'summarize' | 'correct-grammar' | 'translate-french';
const taskPrompts: Record<Task, string> = {
    'summarize': 'Summarize the following text concisely:',
    'correct-grammar': 'Correct the grammar and spelling in the following text:',
    'translate-french': 'Translate the following text to French:',
};

const TextTools: React.FC = () => {
    const [inputText, setInputText] = useState('');
    const [outputText, setOutputText] = useState('');
    const [task, setTask] = useState<Task>('summarize');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleRunTask = async () => {
        if (!inputText.trim()) {
            setError('Please enter some text.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setOutputText('');

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const model = task === 'translate-french' ? 'gemini-2.5-pro' : 'gemini-2.5-flash';
            const fullPrompt = `${taskPrompts[task]}\n\n---\n\n${inputText}`;
            
            const response = await ai.models.generateContent({
                model: model,
                contents: fullPrompt,
            });

            setOutputText(response.text);
        } catch (e) {
            const errorMsg = e instanceof Error ? e.message : "An unknown error occurred.";
            setError(`Task failed: ${errorMsg}`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="p-4 sm:p-6 lg:p-8 h-full flex flex-col">
            <header className="mb-4 flex-shrink-0">
                <h2 className="text-2xl font-bold text-white">Text Tools</h2>
                <p className="text-gray-400">Analyze, edit, and transform text with AI.</p>
            </header>

            <div className="flex-shrink-0 mb-4">
                <label htmlFor="task-select" className="block text-sm font-medium text-gray-300 mb-2">Select Task</label>
                <select 
                    id="task-select"
                    value={task}
                    onChange={(e) => setTask(e.target.value as Task)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-md p-2 text-white focus:ring-blue-500 focus:border-blue-500"
                    disabled={isLoading}
                >
                    <option value="summarize">Summarize</option>
                    <option value="correct-grammar">Correct Grammar</option>
                    <option value="translate-french">Translate to French</option>
                </select>
            </div>

            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto">
                <div className="flex flex-col">
                    <label htmlFor="input-text" className="block text-sm font-medium text-gray-300 mb-2">Input</label>
                    <textarea
                        id="input-text"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder="Enter your text here..."
                        className="flex-1 w-full bg-gray-800 border border-gray-700 rounded-md p-2 text-white placeholder-gray-500 focus:ring-blue-500 focus:border-blue-500"
                        disabled={isLoading}
                    />
                </div>
                <div className="flex flex-col">
                    <label htmlFor="output-text" className="block text-sm font-medium text-gray-300 mb-2">Output</label>
                    <div className="flex-1 w-full bg-gray-800 border border-gray-700 rounded-md p-2 text-white overflow-y-auto whitespace-pre-wrap">
                        {isLoading ? <div className="text-gray-400">Processing...</div> : outputText}
                    </div>
                </div>
            </div>

            <div className="flex-shrink-0 mt-4">
                 {error && <div className="text-red-400 p-2 text-center mb-2">{error}</div>}
                <button
                    onClick={handleRunTask}
                    disabled={isLoading}
                    className="w-full py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
                >
                    {isLoading ? 'Running...' : 'Run Task'}
                </button>
            </div>
        </div>
    );
};

export default TextTools;
