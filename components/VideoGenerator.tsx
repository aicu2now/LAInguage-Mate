import React, { useState, useEffect, useCallback } from 'react';
import { GoogleGenAI } from '@google/genai';

// Assume window.aistudio is available
// FIX: Define a clear interface for aistudio to prevent declaration conflicts.
interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
}
declare global {
    interface Window {
        aistudio: AIStudio;
    }
}

const loadingMessages = [
    "Warming up the digital cameras...",
    "Directing the virtual actors...",
    "Rendering scene one...",
    "Applying special effects...",
    "Finalizing the cut...",
    "This can take a few minutes. Please wait...",
];


const VideoGenerator: React.FC = () => {
    const [prompt, setPrompt] = useState('');
    const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState(loadingMessages[0]);
    const [error, setError] = useState<string | null>(null);
    const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
    const [apiKeySelected, setApiKeySelected] = useState<boolean | null>(null);

    const checkApiKey = useCallback(async () => {
        if(window.aistudio) {
            const hasKey = await window.aistudio.hasSelectedApiKey();
            setApiKeySelected(hasKey);
        } else {
            setApiKeySelected(false);
            setError("AISTUDIO environment not detected. Video generation is unavailable.");
        }
    }, []);

    useEffect(() => {
        checkApiKey();
    }, [checkApiKey]);
    
    useEffect(() => {
        // FIX: Use 'number' for the interval ID type in a browser environment instead of 'NodeJS.Timeout'.
        let interval: number;
        if (isLoading) {
            interval = setInterval(() => {
                setLoadingMessage(prev => {
                    const currentIndex = loadingMessages.indexOf(prev);
                    const nextIndex = (currentIndex + 1) % loadingMessages.length;
                    return loadingMessages[nextIndex];
                });
            }, 3000);
        }
        return () => clearInterval(interval);
    }, [isLoading]);

    const handleSelectKey = async () => {
        try {
            await window.aistudio.openSelectKey();
            // Assume success and optimistically update UI
            setApiKeySelected(true);
        } catch (e) {
            setError("Could not open API key selection dialog.");
        }
    };
    
    const handleGenerate = async () => {
        if (!prompt.trim()) {
            setError('Please enter a prompt.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setGeneratedVideoUrl(null);
        setLoadingMessage(loadingMessages[0]);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            let operation = await ai.models.generateVideos({
                model: 'veo-3.1-fast-generate-preview',
                prompt: prompt,
                config: {
                    numberOfVideos: 1,
                    resolution: '720p',
                    aspectRatio: aspectRatio
                }
            });

            while (!operation.done) {
                await new Promise(resolve => setTimeout(resolve, 10000));
                operation = await ai.operations.getVideosOperation({ operation: operation });
            }

            const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
            if (downloadLink) {
                 const videoUrl = `${downloadLink}&key=${process.env.API_KEY}`;
                 setGeneratedVideoUrl(videoUrl);
            } else {
                throw new Error("Video generation completed, but no download link was found.");
            }
        } catch (e: any) {
            const errorMsg = e instanceof Error ? e.message : 'An unknown error occurred.';
            if (errorMsg.includes("Requested entity was not found")) {
                setError("Your API key is invalid. Please select a valid key.");
                setApiKeySelected(false); // Reset key state
            } else {
                 setError(`Video generation failed: ${errorMsg}`);
            }
        } finally {
            setIsLoading(false);
        }
    };

    if (apiKeySelected === null) {
        return <div className="text-center p-8">Checking API key status...</div>;
    }
    
    if (!apiKeySelected) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center p-4 bg-gray-800 rounded-lg">
                <h3 className="text-xl font-semibold mb-2">API Key Required for Video Generation</h3>
                <p className="text-gray-400 mb-4 max-w-md">Veo video generation requires you to select a personal API key. This ensures proper billing and usage tracking.</p>
                <p className="text-gray-400 mb-4 max-w-md">For information on billing, please visit <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">ai.google.dev/gemini-api/docs/billing</a>.</p>
                <button onClick={handleSelectKey} className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
                    Select API Key
                </button>
                 {error && <p className="text-red-400 mt-4">{error}</p>}
            </div>
        );
    }
    
    return (
        <div className="flex flex-col h-full space-y-4">
            <div className="flex-shrink-0">
                <label htmlFor="video-prompt" className="block text-sm font-medium text-gray-300 mb-2">
                    Video Prompt
                </label>
                <textarea
                    id="video-prompt"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="e.g., A cinematic shot of a robot learning to paint a landscape."
                    className="w-full bg-gray-800 border border-gray-700 rounded-md p-2 text-white placeholder-gray-500 focus:ring-blue-500 focus:border-blue-500"
                    rows={3}
                    disabled={isLoading}
                />
                <div className="mt-2">
                    <span className="text-sm font-medium text-gray-300 mr-4">Aspect Ratio:</span>
                    <div className="inline-flex rounded-md shadow-sm" role="group">
                        <button type="button" onClick={() => setAspectRatio('16:9')} disabled={isLoading} className={`px-4 py-2 text-sm font-medium rounded-l-lg border ${aspectRatio === '16:9' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600'}`}>16:9 (Landscape)</button>
                        <button type="button" onClick={() => setAspectRatio('9:16')} disabled={isLoading} className={`px-4 py-2 text-sm font-medium rounded-r-lg border ${aspectRatio === '9:16' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600'}`}>9:16 (Portrait)</button>
                    </div>
                </div>
                <button onClick={handleGenerate} disabled={isLoading} className="mt-4 w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors">
                    {isLoading ? 'Generating Video...' : 'Generate Video'}
                </button>
            </div>

            <div className="flex-1 flex items-center justify-center bg-gray-800 rounded-lg border-2 border-dashed border-gray-700 p-4">
                {isLoading && <div className="text-gray-400 text-center">{loadingMessage}</div>}
                {error && <div className="text-red-400 text-center">{error}</div>}
                {generatedVideoUrl && <video src={generatedVideoUrl} controls autoPlay loop className="max-h-full max-w-full object-contain rounded-md" />}
                {!isLoading && !error && !generatedVideoUrl && <div className="text-gray-500">Your generated video will appear here.</div>}
            </div>
        </div>
    );
};

export default VideoGenerator;