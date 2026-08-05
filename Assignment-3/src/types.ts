// Raw API Interfaces
export interface ApiAddress {
  city: string;
}

export interface ApiUser {
  id: number;
  name: string;
  email: string;
  address: ApiAddress;
}

export interface ApiPost {
  id: number;
  userId: number;
  title: string;
  body: string;
}

export interface ApiTodo {
  id: number;
  userId: number;
  title: string;
  completed: boolean;
}

// User Report Interface
export interface UserReport {
  name: string;
  email: string;
  city: string;
  postCount: number;
  completedTodos: number;
  openTodos: number;
  totalTodos: number;
}

// Summary Statistics Interface
export interface SummaryStats {
  totalUsers: number;
  totalPosts: number;
  avgPostsPerUser: string;
  mostCompletedTodos: number;
  topTodoUser: string;
}

// Generic Key Selector Function Type
export type KeyFn<T> = (item: T) => string;