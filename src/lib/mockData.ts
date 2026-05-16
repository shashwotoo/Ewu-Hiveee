import { Note, FacultyReview, Task, MarketplaceItem, Message } from '@/types';

export const MOCK_NOTES: Note[] = [
  {
    id: 'mock-note-1',
    title: 'CSE207 Midterm Compilation',
    course_code: 'CSE207',
    file_url: '#',
    uploader_id: 'mock-user-1',
    downloads: 124,
    created_at: new Date().toISOString(),
    profiles: { id: 'p1', name: 'Fahim Rahman', fame_score: 45 } as any
  },
  {
    id: 'mock-note-2',
    title: 'ENG101 Complete Grammar Rules',
    course_code: 'ENG101',
    file_url: '#',
    uploader_id: 'mock-user-2',
    downloads: 89,
    created_at: new Date(Date.now() - 86400000).toISOString(),
    profiles: { id: 'p2', name: 'Sakib Hassan', fame_score: 22 } as any
  },
  {
    id: 'mock-note-3',
    title: 'MAT104 Calculus Tricks',
    course_code: 'MAT104',
    file_url: '#',
    uploader_id: 'mock-user-3',
    downloads: 330,
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    profiles: { id: 'p3', name: 'Nusrat Jahan', fame_score: 110 } as any
  }
];

export const MOCK_REVIEWS: FacultyReview[] = [
  {
    id: 'mock-rev-1',
    faculty_name: 'Dr. Rashedur Rahman',
    dept: 'CSE',
    rating_teaching: 5,
    rating_marking: 4,
    rating_helpfulness: 5,
    comment: 'Incredible lectures! He explains complex algorithms easily. Marking is fair but strict. Highly recommend taking his classes if you want to learn.',
    is_anonymous: false,
    user_id: 'mock-user-4',
    created_at: new Date().toISOString(),
    profiles: { name: 'Ahsan Ali' } as any
  },
  {
    id: 'mock-rev-2',
    faculty_name: 'Prof. Shamim Hasnat',
    dept: 'EEE',
    rating_teaching: 4,
    rating_marking: 3,
    rating_helpfulness: 4,
    comment: 'Good teacher, but exams are very tough. Assignments require a lot of time.',
    is_anonymous: true,
    user_id: 'mock-user-5',
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    profiles: { name: 'Hidden Bee' } as any
  }
];

export const MOCK_MARKET_ITEMS: MarketplaceItem[] = [
  {
    id: 'mock-market-1',
    title: 'Arduino Uno R3 Kit',
    description: 'Barely used, comes with all jumper wires, breadboard, and some basic sensors. Perfect for EEE/CSE projects.',
    price: 850,
    category: 'Electronics',
    status: 'available',
    seller_id: 'mock-user-1',
    image_url: 'https://images.unsplash.com/photo-1555617781-42b7858c8ecb?auto=format&fit=crop&q=80&w=400',
    created_at: new Date().toISOString(),
    profiles: { name: 'Fahim Rahman' } as any
  },
  {
    id: 'mock-market-2',
    title: 'Stewart Calculus 8th Ed',
    description: 'A bit worn out but no pages missing. Has some highlights inside.',
    price: 200,
    category: 'Books',
    status: 'available',
    seller_id: 'mock-user-2',
    image_url: 'https://images.unsplash.com/photo-1512820200504-0f220ecbafdc?auto=format&fit=crop&q=80&w=400',
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    profiles: { name: 'Sakib Hassan' } as any
  }
];

export const MOCK_TASKS: Task[] = [
  {
    id: 'mock-task-1',
    title: 'Need a logo for my CSC499 Project',
    description: 'Looking for someone to design a quick vector logo for our thesis project. Budget is 500 BDT.',
    category: 'Design',
    buyer_id: 'mock-user-3',
    seller_id: null,
    price: 500,
    status: 'pending',
    file_url: null,
    created_at: new Date().toISOString(),
    buyer: { name: 'Nusrat Jahan' } as any
  },
  {
    id: 'mock-task-2',
    title: 'Help with MAT104 Assignment',
    description: 'Stuck on the last 3 calculus problems. Need someone to explain the steps.',
    category: 'Academic Help',
    buyer_id: 'mock-user-4',
    seller_id: 'mock-user-5',
    price: 300,
    status: 'escrow',
    file_url: null,
    created_at: new Date(Date.now() - 86400000).toISOString(),
    buyer: { name: 'Ahsan Ali' } as any,
    seller: { name: 'Fahim Rahman' } as any
  }
];

export const MOCK_MESSAGES: Message[] = [
  {
    id: 'msg-1',
    sender_id: 'mock-user-1',
    receiver_id: 'mock-user-2',
    content: 'Hi, is the Arduino Kit still available?',
    file_url: null,
    created_at: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 'msg-2',
    sender_id: 'mock-user-2',
    receiver_id: 'mock-user-1',
    content: 'Yes! Still here. Are you in campus today?',
    file_url: null,
    created_at: new Date(Date.now() - 1800000).toISOString(),
  }
];

