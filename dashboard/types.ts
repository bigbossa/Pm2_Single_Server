export enum UserRole {
  ADMIN = 'ADMIN',
  EDITOR = 'EDITOR',
  VIEWER = 'VIEWER',
}

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED',
  PENDING = 'PENDING',
}

export enum AppStatus {
  ONLINE = 'ONLINE',
  MAINTENANCE = 'MAINTENANCE',
  OFFLINE = 'OFFLINE',
}

export interface Application {
  id: string;
  name: string;
  description: string;
  status: AppStatus;
  icon: string;
  url: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  avatar: string;
  allowedApps: string[]; // Array of Application IDs
  lastLogin: string;
}

export interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  totalApps: number;
  appsOnline: number;
}

export type ViewState = 'dashboard' | 'users' | 'apps' | 'ai-insights';
