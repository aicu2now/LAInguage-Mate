import React, { useState } from 'react';
import { Page } from './types';
import Sidebar from './components/Sidebar';
import ChatTutor from './pages/ChatTutor';
import CreativeStudio from './pages/CreativeStudio';
import PronunciationPractice from './pages/PronunciationPractice';
import TextTools from './pages/TextTools';
import ListenRepeat from './pages/ListenRepeat';

const App: React.FC = () => {
  const [activePage, setActivePage] = useState<Page>(Page.ChatTutor);

  const renderPage = () => {
    switch (activePage) {
      case Page.ChatTutor:
        return <ChatTutor />;
      case Page.CreativeStudio:
        return <CreativeStudio />;
      case Page.PronunciationPractice:
        return <PronunciationPractice />;
      case Page.TextTools:
        return <TextTools />;
      case Page.ListenRepeat:
        return <ListenRepeat />;
      default:
        return <ChatTutor />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-900 text-gray-100 font-sans">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />
      <main className="flex-1 overflow-y-auto">
        {renderPage()}
      </main>
    </div>
  );
};

export default App;
