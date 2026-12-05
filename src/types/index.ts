export type ThemeMode = 'light' | 'dark';
export type LanguageMode = 'en' | 'hi';

export type SignCategory =
  | 'Greetings'
  | 'Everyday'
  | 'Polite'
  | 'Emergency'
  | 'Questions'
  | 'Responses';

export type GestureIllustrationKey =
  | 'hello'
  | 'yes'
  | 'no'
  | 'thank-you'
  | 'help'
  | 'please'
  | 'sorry'
  | 'how-are-you'
  | 'water'
  | 'good-morning'
  | 'stop'
  | 'friend';

export interface SignItem {
  id: string;
  english: string;
  hindi: string;
  transliteration: string;
  confidence: number;
  category: SignCategory;
  difficulty: 'Beginner' | 'Intermediate';
  gestureKey: GestureIllustrationKey;
  emojiFallback: string;
  description: string;
  howToPerform: string[];
  exampleSentenceEn: string;
  exampleSentenceHi: string;
  isCommon?: boolean;
}

export interface TranscriptEntry {
  id: string;
  english: string;
  hindi: string;
  confidence: number;
  timestamp: string;
}

export interface LearningLesson {
  id: string;
  title: string;
  titleHi: string;
  category: string;
  duration: string;
  level: 'Beginner' | 'Intermediate';
  progress: number;
  signIds: string[];
  summary: string;
}

export interface CommunityPost {
  id: string;
  author: string;
  role: string;
  avatarInitials: string;
  avatarColor: string;
  timeAgo: string;
  tag: string;
  title: string;
  body: string;
  likes: number;
  replies: number;
}
