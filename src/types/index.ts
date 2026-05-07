export interface User {
  username: string;
  password: string;
}

export interface Product {
  name: string;
  price: string;
  description?: string;
}

// Reqres.in shapes
export interface ReqresUser {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  avatar: string;
}

export interface ReqresListResponse<T> {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
  data: T[];
}

export interface ReqresSingleResponse<T> {
  data: T;
}

export interface ReqresAuthResponse {
  token?: string;
  error?: string;
}

// GitHub REST API shapes
export interface GitHubUser {
  login: string;
  id: number;
  name: string | null;
  email: string | null;
  public_repos: number;
  followers: number;
  following: number;
  type: 'User' | 'Organization';
}

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  private: boolean;
  html_url: string;
  description: string | null;
  stargazers_count: number;
  language: string | null;
  default_branch: string;
}

export interface GitHubRateLimit {
  resources: {
    core: { limit: number; used: number; remaining: number; reset: number };
  };
  rate: { limit: number; used: number; remaining: number; reset: number };
}
