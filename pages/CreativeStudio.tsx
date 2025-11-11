import React, { useState } from 'react';
import ImageGenerator from '../components/ImageGenerator';
import VideoGenerator from '../components/VideoGenerator';

type CreativeTab = 'image' | 'video';

const CreativeStudio: React.FC = () => {
    const [activeTab, setActiveTab] = useState<CreativeTab>('image');

    const renderTabContent = () => {
        switch (activeTab) {
            case 'image':
                return <ImageGenerator />;
            case 'video':
                return <VideoGenerator />;
            default:
                return null;
        }
    };

    return (
        <div className="p-4 sm:p-6 lg:p-8 h-full flex flex-col">
            <header className="mb-6">
                <h2 className="text-2xl font-bold text-white">Creative Studio</h2>
                <p className="text-gray-400">Generate visual aids for your learning journey.</p>
            </header>
            <div className="flex border-b border-gray-700 mb-6">
                <button
                    onClick={() => setActiveTab('image')}
                    className={`px-4 py-2 font-medium text-sm transition-colors ${
                        activeTab === 'image'
                            ? 'border-b-2 border-blue-500 text-white'
                            : 'text-gray-400 hover:text-white'
                    }`}
                >
                    Image Generator
                </button>
                <button
                    onClick={() => setActiveTab('video')}
                    className={`px-4 py-2 font-medium text-sm transition-colors ${
                        activeTab === 'video'
                            ? 'border-b-2 border-blue-500 text-white'
                            : 'text-gray-400 hover:text-white'
                    }`}
                >
                    Video Generator
                </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {renderTabContent()}
            </div>
        </div>
    );
};

export default CreativeStudio;
