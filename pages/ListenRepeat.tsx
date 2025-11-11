import React, { useState, useRef } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import { decode, decodeAudioData, blobToBase64 } from '../utils/audioUtils';

const ListenRepeat: React.FC = () => {
    // TTS State
    const [textToSpeak, setTextToSpeak] = useState('Hello, how are you today?');
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [ttsError, setTtsError] = useState<string | null>(null);

    // Transcription State
    const [isRecording, setIsRecording] = useState(false);
    const [transcribedText, setTranscribedText] = useState<string | null>(null);
    const [transcriptionError, setTranscriptionError] = useState<string | null>(null);
    const [isTranscribing, setIsTranscribing] = useState(false);

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);

    const handleSpeak = async () => {
        if (!textToSpeak.trim() || isSpeaking) return;
        setIsSpeaking(true);
        setTtsError(null);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash-preview-tts",
                contents: [{ parts: [{ text: textToSpeak }] }],
                config: {
                    responseModalities: [Modality.AUDIO],
                    speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
                },
            });

            const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
            if (base64Audio) {
                const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
                const audioBuffer = await decodeAudioData(decode(base64Audio), outputAudioContext, 24000, 1);
                const source = outputAudioContext.createBufferSource();
                source.buffer = audioBuffer;
                source.connect(outputAudioContext.destination);
                source.start();
                source.onended = () => setIsSpeaking(false);
            } else {
                throw new Error("No audio data received from API.");
            }
        } catch (e) {
            const errorMsg = e instanceof Error ? e.message : "An unknown error occurred.";
            setTtsError(`TTS failed: ${errorMsg}`);
            setIsSpeaking(false);
        }
    };

    const handleStartRecording = async () => {
        setTranscribedText(null);
        setTranscriptionError(null);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);
            mediaRecorderRef.current.ondataavailable = (event) => {
                audioChunksRef.current.push(event.data);
            };
            mediaRecorderRef.current.onstop = handleTranscription;
            audioChunksRef.current = [];
            mediaRecorderRef.current.start();
            setIsRecording(true);
        } catch (err) {
            setTranscriptionError("Could not access microphone.");
        }
    };

    const handleStopRecording = () => {
        mediaRecorderRef.current?.stop();
        setIsRecording(false);
        setIsTranscribing(true);
    };

    const handleTranscription = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        try {
            const base64Audio = await blobToBase64(audioBlob);
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: {
                    parts: [
                        { inlineData: { mimeType: 'audio/webm', data: base64Audio } },
                        { text: 'Transcribe the audio.' }
                    ]
                }
            });
            setTranscribedText(response.text);
        } catch (e) {
            const errorMsg = e instanceof Error ? e.message : "An unknown error occurred.";
            setTranscriptionError(`Transcription failed: ${errorMsg}`);
        } finally {
            setIsTranscribing(false);
            // Stop microphone tracks
            mediaRecorderRef.current?.stream.getTracks().forEach(track => track.stop());
        }
    };

    return (
        <div className="p-4 sm:p-6 lg:p-8 h-full flex flex-col space-y-8">
            <header>
                <h2 className="text-2xl font-bold text-white">Listen & Repeat</h2>
                <p className="text-gray-400">Practice your listening and speaking skills.</p>
            </header>

            {/* Listen Section */}
            <div className="bg-gray-800 p-6 rounded-lg">
                <h3 className="text-lg font-semibold mb-3">1. Listen to the AI Tutor</h3>
                <textarea
                    value={textToSpeak}
                    onChange={(e) => setTextToSpeak(e.target.value)}
                    className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 text-white placeholder-gray-400"
                    rows={2}
                    disabled={isSpeaking}
                />
                <button
                    onClick={handleSpeak}
                    disabled={isSpeaking}
                    className="mt-3 w-full py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-600"
                >
                    {isSpeaking ? 'Speaking...' : 'Speak Text'}
                </button>
                {ttsError && <p className="text-red-400 mt-2 text-sm">{ttsError}</p>}
            </div>

            {/* Repeat Section */}
            <div className="bg-gray-800 p-6 rounded-lg">
                <h3 className="text-lg font-semibold mb-3">2. Repeat the Phrase</h3>
                <button
                    onClick={isRecording ? handleStopRecording : handleStartRecording}
                    disabled={isTranscribing}
                    className={`w-full py-2 text-white rounded-md transition-colors ${
                        isRecording 
                        ? 'bg-red-600 hover:bg-red-700' 
                        : 'bg-green-600 hover:bg-green-700'
                    } disabled:bg-gray-600`}
                >
                    {isRecording ? 'Stop Recording' : 'Start Recording'}
                </button>
                <div className="mt-4 p-4 h-24 bg-gray-700 rounded-md text-gray-300 overflow-y-auto">
                    {isTranscribing && <p>Transcribing your speech...</p>}
                    {transcribedText && <p><strong>You said:</strong> {transcribedText}</p>}
                    {!isTranscribing && !transcribedText && <p className="text-gray-500">Your transcription will appear here.</p>}
                </div>
                {transcriptionError && <p className="text-red-400 mt-2 text-sm">{transcriptionError}</p>}
            </div>
        </div>
    );
};

export default ListenRepeat;
