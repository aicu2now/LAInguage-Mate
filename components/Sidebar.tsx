import React from 'react';
import { Page } from '../types';
import { ChatIcon } from './icons/ChatIcon';
import { CreativeIcon } from './icons/CreativeIcon';
import { PronunciationIcon } from './icons/PronunciationIcon';
import { TextIcon } from './icons/TextIcon';
import { ListenIcon } from './icons/ListenIcon';

interface SidebarProps {
  activePage: Page;
  setActivePage: (page: Page) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activePage, setActivePage }) => {
  const navItems = [
    { page: Page.ChatTutor, icon: <ChatIcon /> },
    { page: Page.CreativeStudio, icon: <CreativeIcon /> },
    { page: Page.PronunciationPractice, icon: <PronunciationIcon /> },
    { page: Page.TextTools, icon: <TextIcon /> },
    { page: Page.ListenRepeat, icon: <ListenIcon /> },
  ];

  return (
    <nav className="w-64 bg-gray-800 p-4 flex flex-col justify-between h-full border-r border-gray-700">
      <div>
        <div className="mb-10 p-2">
          <h1 className="text-2xl font-bold text-white tracking-wider">
            AI Tutor
          </h1>
          <p className="text-sm text-gray-400">Your Language Companion</p>
        </div>
        <ul>
          {navItems.map(({ page, icon }) => (
            <li key={page} className="mb-2">
              <button
                onClick={() => setActivePage(page)}
                className={`flex items-center w-full p-3 rounded-lg transition-colors duration-200 ${
                  activePage === page
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                }`}
              >
                {icon}
                <span className="ml-4 font-medium">{page}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="text-center text-xs text-gray-500">
          <p>&copy; 2024 AI Language Tutor</p>
      </div>
    </nav>
  );
};

export default Sidebar;
