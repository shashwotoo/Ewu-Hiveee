export interface Profile {
  id: string;
  student_id: string;
  name: string;
  dept: string;
  semester: string;
  fame_score: number;
  rating: number;
  avatar_url: string;
  updated_at: string;
}

export interface Note {
  id: string;
  title: string;
  course_code: string;
  uploader_id: string;
  file_url: string;
  downloads: number;
  created_at: string;
  profiles?: Profile;
}

export interface FacultyReview {
  id: string;
  faculty_name: string;
  dept: string;
  rating_teaching: number;
  rating_marking: number;
  rating_helpfulness: number;
  comment: string;
  is_anonymous: boolean;
  user_id: string;
  created_at: string;
  profiles?: Profile;
}

export interface MarketplaceItem {
  id: string;
  title: string;
  price: number;
  description: string;
  category: string;
  seller_id: string;
  status: 'available' | 'dealt';
  image_url: string;
  created_at: string;
  profiles?: Profile;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  category: string;
  buyer_id: string;
  seller_id: string | null;
  price: number;
  status: 'pending' | 'escrow' | 'delivered' | 'completed';
  file_url: string | null;
  created_at: string;
  buyer?: Profile;
  seller?: Profile;
}

export interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  file_url: string | null;
  created_at: string;
}
