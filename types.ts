export enum PhotoQuality {
  BASIC = 'Basic',
  STANDARD = 'Standard',
  HIGH = 'High',
}

export enum EventStatus {
  PENDING = 'Pending',
  OPEN = 'Open',
  SELECTION_COMPLETED = 'Selection Completed',
  COMPLETED = 'Completed',
}

export interface Customer {
  id: string;
  name: string;
  mobile: string;
  email?: string;
  createdAt: string;
}

export interface Photo {
  id: string;
  url: string; // Original High Res URL
  previewUrl: string; // Compressed/Watermarked URL
  name: string;
  isSelected: boolean;
  isFavorite: boolean;
  isRejected: boolean;
  comment?: string;
}

export interface Event {
  id: string;
  customerId: string;
  name: string;
  accessCode: string;
  quality: PhotoQuality;
  watermark: boolean;
  notes?: string;
  status: EventStatus;
  createdAt: string;
  photos: Photo[];
}

export interface StudioProfile {
  studioName: string;
  ownerName: string;
  email: string;
  mobile: string;
  website?: string;
  instagram?: string;
  facebook?: string;
  youtube?: string;
  logoUrl?: string;
  coverUrl?: string;
}

export interface AppSettings {
  defaultWatermark: boolean;
  defaultQuality: PhotoQuality;
  notifyOnSubmit: boolean;
  darkMode: boolean;
}

export interface ActivityLog {
  id: string;
  action: string; // e.g., "Event Created", "Photos Uploaded"
  description: string;
  timestamp: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

export interface DashboardStats {
  totalCustomers: number;
  activeEvents: number;
  completedEvents: number;
  totalPhotos: number;
  pendingSelections: number;
}
