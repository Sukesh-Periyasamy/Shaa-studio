
import { Customer, Event, EventStatus, Photo, PhotoQuality, StudioProfile, AppSettings, ActivityLog, DashboardStats } from '../types';

/**
 * SHAA STUDIOS - HYBRID SERVICE LAYER
 * 
 * This file acts as the Client SDK. 
 * Currently set to MOCK mode for the browser preview.
 * In production, update API_URL and set USE_MOCK = false.
 */

const USE_MOCK = true; // TOGGLE THIS FOR PRODUCTION
const API_URL = 'http://localhost:5000/api';

// --- MOCK DATA STORAGE KEYS ---
const KEYS = {
  CUSTOMERS: 'shaa_customers',
  EVENTS: 'shaa_events',
  PROFILE: 'shaa_profile',
  SETTINGS: 'shaa_settings',
  ACTIVITY: 'shaa_activity',
  AUTH: 'shaa_auth_token',
};

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// --- INITIAL SEEDING ---
const seedData = () => {
  if (typeof window === 'undefined') return;
  
  if (!localStorage.getItem(KEYS.PROFILE)) {
    const profile: StudioProfile = {
      studioName: 'SHAA STUDIOS',
      ownerName: 'Shaa Photographer',
      email: 'hello@shaastudios.com',
      mobile: '+1 234 567 890',
      website: 'www.shaastudios.com',
      instagram: '@shaa_studios',
    };
    localStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
  }

  if (!localStorage.getItem(KEYS.SETTINGS)) {
    const settings: AppSettings = {
      defaultWatermark: true,
      defaultQuality: PhotoQuality.HIGH,
      notifyOnSubmit: true,
      darkMode: false,
    };
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  }

  if (!localStorage.getItem(KEYS.EVENTS)) localStorage.setItem(KEYS.EVENTS, JSON.stringify([]));
  if (!localStorage.getItem(KEYS.CUSTOMERS)) localStorage.setItem(KEYS.CUSTOMERS, JSON.stringify([]));
  if (!localStorage.getItem(KEYS.ACTIVITY)) localStorage.setItem(KEYS.ACTIVITY, JSON.stringify([]));
};

seedData();

// --- HELPER: LOGGING ---
export const logActivity = (action: string, description: string, type: ActivityLog['type'] = 'info') => {
    if (!USE_MOCK) return; // Server handles logs in production
    const logs: ActivityLog[] = JSON.parse(localStorage.getItem(KEYS.ACTIVITY) || '[]');
    const newLog: ActivityLog = {
        id: crypto.randomUUID(),
        action,
        description,
        timestamp: new Date().toISOString(),
        type
    };
    localStorage.setItem(KEYS.ACTIVITY, JSON.stringify([newLog, ...logs].slice(0, 50)));
};

export const getActivityLogs = async (): Promise<ActivityLog[]> => {
    if (USE_MOCK) {
        await delay(300);
        return JSON.parse(localStorage.getItem(KEYS.ACTIVITY) || '[]');
    }
    return [];
};

// ==========================================
// AUTHENTICATION
// ==========================================
export const loginAdmin = async (email: string, password: string): Promise<boolean> => {
    if (USE_MOCK) {
        await delay(800);
        if (password === 'password') {
            localStorage.setItem(KEYS.AUTH, 'shaa-jwt-token');
            return true;
        }
        return false;
    } else {
        // Real API Implementation
        try {
            const res = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            if (res.ok) {
                const data = await res.json();
                localStorage.setItem(KEYS.AUTH, data.token);
                return true;
            }
            return false;
        } catch (e) { return false; }
    }
};

export const logoutAdmin = () => {
    localStorage.removeItem(KEYS.AUTH);
};

export const isAuthenticated = () => {
    return !!localStorage.getItem(KEYS.AUTH);
};

// ==========================================
// DASHBOARD & STATS
// ==========================================
export const getDashboardStats = async (): Promise<DashboardStats> => {
    if (USE_MOCK) {
        await delay(300);
        const customers = JSON.parse(localStorage.getItem(KEYS.CUSTOMERS) || '[]');
        const events: Event[] = JSON.parse(localStorage.getItem(KEYS.EVENTS) || '[]');
        let totalPhotos = 0;
        events.forEach(e => totalPhotos += e.photos.length);

        return {
            totalCustomers: customers.length,
            activeEvents: events.filter(e => e.status === EventStatus.OPEN || e.status === EventStatus.PENDING).length,
            completedEvents: events.filter(e => e.status === EventStatus.COMPLETED).length,
            totalPhotos,
            pendingSelections: events.filter(e => e.status === EventStatus.SELECTION_COMPLETED).length
        };
    }
    // Real API would be: return fetch(`${API_URL}/admin/stats`).then(r => r.json());
    return { totalCustomers: 0, activeEvents: 0, completedEvents: 0, totalPhotos: 0, pendingSelections: 0 };
};

// ==========================================
// CUSTOMERS
// ==========================================
export const getCustomers = async (): Promise<Customer[]> => {
  if (USE_MOCK) {
      await delay(200);
      return JSON.parse(localStorage.getItem(KEYS.CUSTOMERS) || '[]');
  }
  return [];
};

export const addCustomer = async (customer: Omit<Customer, 'id' | 'createdAt'>): Promise<Customer> => {
  if (USE_MOCK) {
      await delay(300);
      const customers = await getCustomers();
      const newC: Customer = { ...customer, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
      localStorage.setItem(KEYS.CUSTOMERS, JSON.stringify([...customers, newC]));
      logActivity('Customer Added', `Added ${customer.name}`, 'success');
      return newC;
  }
  throw new Error("API not implemented");
};

export const deleteCustomer = async (id: string): Promise<void> => {
    if (USE_MOCK) {
        const customers = await getCustomers();
        localStorage.setItem(KEYS.CUSTOMERS, JSON.stringify(customers.filter(c => c.id !== id)));
    }
};

// ==========================================
// EVENTS
// ==========================================
export const getEvents = async (): Promise<Event[]> => {
  if (USE_MOCK) {
      await delay(300);
      return JSON.parse(localStorage.getItem(KEYS.EVENTS) || '[]');
  }
  return [];
};

export const getEventById = async (id: string): Promise<Event | undefined> => {
    const events = await getEvents();
    return events.find(e => e.id === id);
};

export const getEventByCode = async (code: string): Promise<Event | undefined> => {
    if (USE_MOCK) {
        await delay(500);
        const events = await getEvents();
        // Mock security: ensure code matches case-insensitively
        return events.find(e => e.accessCode.toUpperCase() === code.toUpperCase());
    }
    return undefined;
};

export const createEvent = async (eventData: any): Promise<Event> => {
    if (USE_MOCK) {
        await delay(500);
        const events = await getEvents();
        const newEvent: Event = {
            ...eventData,
            id: crypto.randomUUID(),
            createdAt: new Date().toISOString(),
            status: EventStatus.PENDING,
            photos: []
        };
        localStorage.setItem(KEYS.EVENTS, JSON.stringify([...events, newEvent]));
        logActivity('Event Created', `Created ${eventData.name}`, 'success');
        return newEvent;
    }
    throw new Error("API not implemented");
};

export const updateEventStatus = async (id: string, status: EventStatus): Promise<void> => {
    if (USE_MOCK) {
        const events = await getEvents();
        const updated = events.map(e => e.id === id ? { ...e, status } : e);
        localStorage.setItem(KEYS.EVENTS, JSON.stringify(updated));
        logActivity('Event Status', `Event ${id} changed to ${status}`);
    }
};

export const deleteEvent = async (id: string): Promise<void> => {
    if (USE_MOCK) {
        const events = await getEvents();
        localStorage.setItem(KEYS.EVENTS, JSON.stringify(events.filter(e => e.id !== id)));
    }
};

// ==========================================
// PHOTOS & UPLOAD (CRITICAL)
// ==========================================
export const uploadMockPhotos = async (eventId: string, files: FileList): Promise<void> => {
    // In REAL app, this accepts FileList and uses FormData
    if (USE_MOCK) {
        const count = files.length;
        await delay(count * 200); // Simulate processing time
        const events = await getEvents();
        const targetEvent = events.find(e => e.id === eventId);
        if (!targetEvent) throw new Error('Event not found');

        const newPhotos: Photo[] = Array.from(files).map((file, i) => ({
            id: crypto.randomUUID(),
            eventId,
            url: `https://picsum.photos/seed/${file.name}${Date.now()}/1200/800`,
            previewUrl: `https://picsum.photos/seed/${file.name}${Date.now()}/600/400`,
            name: file.name,
            isSelected: false,
            isFavorite: false,
            isRejected: false,
            facesDetected: Math.random() > 0.7 ? 1 : 0, // Simulating detection
            comment: ''
        }));

        targetEvent.photos = [...targetEvent.photos, ...newPhotos];
        if(targetEvent.status === EventStatus.PENDING) targetEvent.status = EventStatus.OPEN;
        
        localStorage.setItem(KEYS.EVENTS, JSON.stringify(events.map(e => e.id === eventId ? targetEvent : e)));
        logActivity('Photos Uploaded', `Added ${count} photos to event`, 'info');
    }
};

// ==========================================
// FACE SEARCH SYSTEM (CRITICAL)
// ==========================================

/**
 * SIMULATES scanning the event for faces.
 * In Production: This calls the Worker to run face-api.js on all images.
 */
export const scanEventFaces = async (eventId: string): Promise<{ scanned: number, facesFound: number }> => {
    if (USE_MOCK) {
        await delay(2000);
        const events = await getEvents();
        const event = events.find(e => e.id === eventId);
        if (!event) throw new Error("Event not found");

        let facesFound = 0;
        // Simulate finding faces in 40% of photos
        event.photos = event.photos.map(p => {
            const hasFace = Math.random() > 0.6;
            if(hasFace) facesFound++;
            return {
                ...p,
                facesDetected: hasFace ? 1 : 0,
                // We assume embeddings are stored on server, not sent to client in full list
            };
        });
        
        localStorage.setItem(KEYS.EVENTS, JSON.stringify(events.map(e => e.id === eventId ? event : e)));
        logActivity('Face Scan', `Scanned ${event.photos.length} photos, found ${facesFound} faces`, 'success');
        return { scanned: event.photos.length, facesFound };
    }
    return { scanned: 0, facesFound: 0 };
};

/**
 * SIMULATES searching for a face.
 * In Production: Sends the uploaded "selfie" to backend, which compares embeddings.
 */
export const searchFaces = async (eventId: string, faceImage: File): Promise<Photo[]> => {
    if (USE_MOCK) {
        await delay(1500); // Processing image
        const event = await getEventById(eventId);
        if (!event) return [];

        // Deterministic mock: Filter photos that "have faces" (mocked previously)
        // In real app, this returns matches based on Vector Cosine Similarity
        const matched = event.photos.filter(p => p.facesDetected > 0 && Math.random() > 0.3); 
        return matched;
    }
    return [];
};

// ==========================================
// SELECTION & ZIP
// ==========================================
export const togglePhotoSelection = async (eventId: string, photoId: string, field: 'isSelected' | 'isFavorite' | 'isRejected') => {
    const events = await getEvents();
    const event = events.find(e => e.id === eventId);
    if (!event) return;

    event.photos = event.photos.map(p => {
        if (p.id === photoId) {
            if (field === 'isRejected' && !p.isRejected) return { ...p, isRejected: true, isSelected: false, isFavorite: false };
            if (field === 'isSelected' && !p.isSelected) return { ...p, isSelected: true, isRejected: false };
            return { ...p, [field]: !p[field] };
        }
        return p;
    });
    localStorage.setItem(KEYS.EVENTS, JSON.stringify(events));
};

export const updatePhotoComment = async (eventId: string, photoId: string, comment: string) => {
    const events = await getEvents();
    const event = events.find(e => e.id === eventId);
    if (!event) return;

    event.photos = event.photos.map(p => {
        if (p.id === photoId) {
            return { ...p, comment };
        }
        return p;
    });
    localStorage.setItem(KEYS.EVENTS, JSON.stringify(events));
};

export const submitSelection = async (eventId: string) => {
    await delay(800);
    await updateEventStatus(eventId, EventStatus.SELECTION_COMPLETED);
    logActivity('Selection Submitted', `Client finished selection for event ${eventId}`, 'success');
};

export const generateZip = async (eventId: string): Promise<string> => {
    if (USE_MOCK) {
        await delay(2000); // Simulating compression
        // In real app, this returns a presigned AWS S3 URL or server file path
        return `https://example.com/download/shaa-studios-selection-${eventId}.zip`;
    }
    return '';
};

// ==========================================
// PROFILE & SETTINGS
// ==========================================
export const getStudioProfile = async () => JSON.parse(localStorage.getItem(KEYS.PROFILE) || '{}');
export const updateStudioProfile = async (p: StudioProfile) => localStorage.setItem(KEYS.PROFILE, JSON.stringify(p));
export const getAppSettings = async () => JSON.parse(localStorage.getItem(KEYS.SETTINGS) || '{}');
export const updateAppSettings = async (s: AppSettings) => localStorage.setItem(KEYS.SETTINGS, JSON.stringify(s));
