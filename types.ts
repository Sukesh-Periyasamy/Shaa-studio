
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

export interface FaceData {
  embedding: number[]; // 128-float vector
  descriptorStr?: string; // Base64 or stringified
  box: { x: number; y: number; w: number; h: number };
}

export interface Photo {
  id: string;
  eventId: string;
  url: string; // Original High Res (S3/Local)
  previewUrl: string; // Compressed/Watermarked
  thumbnailUrl?: string; // Small grid thumb
  name: string;
  
  // Selection State
  isSelected: boolean;
  isFavorite: boolean;
  isRejected: boolean;
  comment?: string;

  // Face AI Data
  facesDetected: number;
  faceData?: FaceData[]; // Only loaded for admin analysis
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
  
  // Meta
  coverPhotoUrl?: string;
  zipUrl?: string; // Link to generated ZIP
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
  action: string;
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
