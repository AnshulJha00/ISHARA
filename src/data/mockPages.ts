import type { CommunityPost, LearningLesson } from '../types';

export const LEARNING_LESSONS: LearningLesson[] = [
  {
    id: 'lesson-greetings',
    title: 'Essential Greetings & Introductions',
    titleHi: 'आवश्यक अभिवादन और परिचय',
    category: 'Module 1 • Basics',
    duration: '8 mins',
    level: 'Beginner',
    progress: 85,
    signIds: ['hello', 'good-morning', 'how-are-you', 'friend'],
    summary:
      'Start warm everyday conversations using foundational greetings in English and Hindi sign alignment.',
  },
  {
    id: 'lesson-politeness',
    title: 'Polite Expressions & Everyday Courtesy',
    titleHi: 'विनम्र अभिव्यक्ति और शिष्टाचार',
    category: 'Module 2 • Courtesy',
    duration: '10 mins',
    level: 'Beginner',
    progress: 60,
    signIds: ['thank-you', 'please', 'sorry'],
    summary:
      'Master courteous everyday signs for classrooms, transit, clinics, and public service counters.',
  },
  {
    id: 'lesson-responses',
    title: 'Quick Responses & Daily Needs',
    titleHi: 'त्वरित उत्तर और दैनिक आवश्यकताएँ',
    category: 'Module 3 • Daily Life',
    duration: '7 mins',
    level: 'Beginner',
    progress: 40,
    signIds: ['yes', 'no', 'water'],
    summary:
      'Communicate clear affirmative, negative, and essential daily requests with confident hand posture.',
  },
  {
    id: 'lesson-safety',
    title: 'Safety, Help & Emergency Signals',
    titleHi: 'सुरक्षा, सहायता और आपातकालीन संकेत',
    category: 'Module 4 • Priority',
    duration: '6 mins',
    level: 'Intermediate',
    progress: 20,
    signIds: ['help', 'stop', 'please'],
    summary:
      'High-clarity signs designed for urgent moments when fast, unambiguous communication matters most.',
  },
];

export const COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'post-1',
    author: 'Aarav Sharma',
    role: 'ISL Educator • Delhi',
    avatarInitials: 'AS',
    avatarColor: 'bg-blue-600',
    timeAgo: '2 hours ago',
    tag: 'Accessibility Tip',
    title: 'Lighting & contrast tips for clearer sign recognition on laptops',
    body: 'Position a soft front-facing lamp slightly above eye level and avoid bright windows behind you. Clear contrast around your fingers dramatically improves recognition confidence.',
    likes: 42,
    replies: 9,
  },
  {
    id: 'post-2',
    author: 'Meera Nair',
    role: 'Deaf Community Advocate • Kochi',
    avatarInitials: 'MN',
    avatarColor: 'bg-emerald-600',
    timeAgo: '5 hours ago',
    tag: 'Bilingual ISL',
    title: 'Why pairing English and Hindi output helps Indian families',
    body: 'In multi-generational households, parents and grandparents often feel much more comfortable reading Devanagari captions or hearing Hindi voice output alongside English.',
    likes: 68,
    replies: 14,
  },
  {
    id: 'post-3',
    author: 'Rohan Kulkarni',
    role: 'Final Year CSE Student • Pune',
    avatarInitials: 'RK',
    avatarColor: 'bg-indigo-600',
    timeAgo: '1 day ago',
    tag: 'Campus Workshop',
    title: 'Hosting an inclusive communication demo at our college tech fest',
    body: 'We set up an Ishara kiosk at the registration desk so Deaf visitors could check schedules and ask directions seamlessly with live speech output.',
    likes: 53,
    replies: 11,
  },
];

export const UPCOMING_EVENTS = [
  {
    id: 'ev-1',
    title: 'Beginner ISL & Deaf Etiquette Circle',
    date: 'Saturday, 14 Dec • 5:00 PM IST',
    format: 'Live Online Session',
    attendees: 124,
  },
  {
    id: 'ev-2',
    title: 'Building Accessible Campus Apps',
    date: 'Wednesday, 18 Dec • 6:30 PM IST',
    format: 'Community Townhall',
    attendees: 89,
  },
];
