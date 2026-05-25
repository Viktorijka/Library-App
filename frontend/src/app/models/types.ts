export interface Author {
  id?: number;
  name: string;
  year?: number;     
  country?: string;   
  book_count?: number; 
}

export interface Book {
  id?: number;
  title: string;
  author_id: number | null;
  author_name?: string;
  status: 'New' | 'Reading' | 'Completed';
  pages: number;
  year?: number;
  description?: string;
}

export interface User {
  id?: number;
  email: string;
  password?: string;
  full_name: string;
  bio?: string;
}