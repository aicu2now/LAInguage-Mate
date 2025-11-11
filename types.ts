export enum Page {
  ChatTutor = 'Chat Tutor',
  CreativeStudio = 'Creative Studio',
  PronunciationPractice = 'Pronunciation Practice',
  TextTools = 'Text Tools',
  ListenRepeat = 'Listen & Repeat',
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
  grounding?: GroundingChunk[];
}

export interface Transcript {
  speaker: 'user' | 'model';
  text: string;
}
