export type AdminRole = 'pembina' | 'pengurus';

export type AmbalanType = 'Ki Hajar' | 'R.A Kartini';

export type GalleryCategory = 'kegiatan' | 'prestasi';

export interface Profile {
  id: string;
  full_name: string;
  role: AdminRole;
  avatar_url: string | null;
  created_at?: string;
}

export interface NewsItem {
  id: string;
  title: string;
  slug: string;
  content: string;
  image_url: string | null;
  published_at: string;
  author_id: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface EventItem {
  id: string;
  title: string;
  date_start: string;
  date_end: string;
  location: string;
  description: string;
  created_at?: string;
  updated_at?: string;
}

export interface GalleryItem {
  id: string;
  image_url: string;
  storage_path: string | null;
  caption: string;
  category: GalleryCategory;
  uploaded_by: string | null;
  created_at: string;
}

export interface BoardMember {
  id: string;
  name: string;
  position: string;
  ambalan_type: AmbalanType;
  photo_url: string | null;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface ApiSuccessResponse<T> {
  data: T;
  message?: string;
}

export interface ApiErrorResponse {
  error: string;
  details?: Record<string, string[]>;
}

export interface AuthSession {
  userId: string;
  email: string;
  accessToken: string;
  fullName: string;
  role: AdminRole;
}
