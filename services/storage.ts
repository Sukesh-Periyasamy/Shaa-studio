import { Customer, Event, EventStatus, Photo, PhotoQuality, StudioProfile, AppSettings, ActivityLog, DashboardStats } from '../types';

// Mock Data Keys
const KEYS = {
  CUSTOMERS: 'studio_customers',
  EVENTS: 'studio_events',
  PROFILE: 'studio_profile',
  SETTINGS: 'studio_settings',
  ACTIVITY: 'studio_activity',
  AUTH: 'studio_auth_token',
};

// Helper to simulate delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// --- Initialization ---
const seedData = () => {
  if (!localStorage.getItem(KEYS.CUSTOMERS)) {
    const initialCustomers: Customer[] = [
      { id: 'c1', name: 'Alice Johnson', mobile: '555-0123', email: 'alice@example.com', createdAt: new Date().toISOString() },
      { id: 'c2', name: 'Bob Smith', mobile: '555-0987', email: 'bob@example.com', createdAt: new Date().toISOString() },
    ];
    localStorage.setItem(KEYS.CUSTOMERS, JSON.stringify(initialCustomers));
  }

  if (!localStorage.getItem(KEYS.PROFILE)) {
    const initialProfile: StudioProfile = {
      studioName: 'Lumina Studios',
      ownerName: 'Jane Doe',
      email: 'contact@luminastudios.com',
      mobile: '555-0000',
      website: 'www.luminastudios.com',
      instagram: '@lumina_studios',
    };
    localStorage.setItem(KEYS.PROFILE, JSON.stringify(initialProfile));
  }

  if (!localStorage.getItem(KEYS.SETTINGS)) {
    const initialSettings: AppSettings = {
      defaultWatermark: true,
      defaultQuality: PhotoQuality.STANDARD,
      notifyOnSubmit: true,
      darkMode: false,
    };
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(initialSettings));
  }

  if (!localStorage.getItem(KEYS.ACTIVITY)) {
      const initialActivity: ActivityLog[] = [
          { id: 'l1', action: 'System Init', description: 'System initialized successfully', timestamp: new Date().toISOString(), type: 'info' }
      ];
      localStorage.setItem(KEYS.ACTIVITY, JSON.stringify(initialActivity));
  }

  if (!localStorage.getItem(KEYS.EVENTS)) {
    // Seed events if empty
    localStorage.setItem(KEYS.EVENTS, JSON.stringify([]));
  }
};

seedData();

// --- Helper: Activity Logger ---
export const logActivity = (action: string, description: string, type: ActivityLog['type'] = 'info') => {
    const logs: ActivityLog[] = JSON.parse(localStorage.getItem(KEYS.ACTIVITY) || '[]');
    const newLog: ActivityLog = {
        id: crypto.randomUUID(),
        action,
        description,
        timestamp: new Date().toISOString(),
        type
    };
    localStorage.setItem(KEYS.ACTIVITY, JSON.stringify([newLog, ...logs].slice(0, 50))); // Keep last 50
};

// --- Auth Services ---
export const loginAdmin = async (email: string, password: string): Promise<boolean> => {
    await delay(800);
    // Mock logic: accepts any email and 'password'
    if (password === 'password') {
        localStorage.setItem(KEYS.AUTH, 'mock-jwt-token');
        return true;
    }
    return false;
};

export const logoutAdmin = () => {
    localStorage.removeItem(KEYS.AUTH);
};

export const isAuthenticated = () => {
    return !!localStorage.getItem(KEYS.AUTH);
};

// --- Dashboard Services ---
export const getDashboardStats = async (): Promise<DashboardStats> => {
    await delay(300);
    const customers = JSON.parse(localStorage.getItem(KEYS.CUSTOMERS) || '[]');
    const events: Event[] = JSON.parse(localStorage.getItem(KEYS.EVENTS) || '[]');
    
    let totalPhotos = 0;
    events.forEach(e => totalPhotos += e.photos.length);

    return {
        totalCustomers: customers.length,
        activeEvents: events.filter(e => e.status === EventStatus.OPEN || e.status === EventStatus.PENDING).length,
        completedEvents: events.filter(e => e.status === EventStatus.COMPLETED || e.status === EventStatus.SELECTION_COMPLETED).length,
        totalPhotos,
        pendingSelections: events.filter(e => e.status === EventStatus.SELECTION_COMPLETED).length
    };
};

export const getActivityLogs = async (): Promise<ActivityLog[]> => {
    await delay(300);
    return JSON.parse(localStorage.getItem(KEYS.ACTIVITY) || '[]');
};

// --- Customer Services ---
export const getCustomers = async (): Promise<Customer[]> => {
  await delay(300);
  return JSON.parse(localStorage.getItem(KEYS.CUSTOMERS) || '[]');
};

export const addCustomer = async (customer: Omit<Customer, 'id' | 'createdAt'>): Promise<Customer> => {
  await delay(300);
  const customers = await getCustomers();
  const newCustomer: Customer = {
    ...customer,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem(KEYS.CUSTOMERS, JSON.stringify([...customers, newCustomer]));
  logActivity('Customer Added', `Added new customer: ${customer.name}`, 'success');
  return newCustomer;
};

export const deleteCustomer = async (id: string): Promise<void> => {
  await delay(300);
  const customers = await getCustomers();
  const filtered = customers.filter((c) => c.id !== id);
  localStorage.setItem(KEYS.CUSTOMERS, JSON.stringify(filtered));
  logActivity('Customer Deleted', `Deleted customer ID: ${id}`, 'warning');
};

// --- Event Services ---
export const getEvents = async (): Promise<Event[]> => {
  await delay(300);
  return JSON.parse(localStorage.getItem(KEYS.EVENTS) || '[]');
};

export const getEventById = async (id: string): Promise<Event | undefined> => {
  const events = await getEvents();
  return events.find((e) => e.id === id);
};

export const getEventByCode = async (code: string): Promise<Event | undefined> => {
  await delay(500);
  const events = await getEvents();
  return events.find((e) => e.accessCode === code);
};

export const createEvent = async (eventData: Omit<Event, 'id' | 'createdAt' | 'photos' | 'status'>): Promise<Event> => {
  await delay(400);
  const events = await getEvents();
  const newEvent: Event = {
    ...eventData,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    status: EventStatus.PENDING,
    photos: [],
  };
  localStorage.setItem(KEYS.EVENTS, JSON.stringify([...events, newEvent]));
  logActivity('Event Created', `Created event: ${eventData.name}`, 'success');
  return newEvent;
};

export const updateEventStatus = async (id: string, status: EventStatus): Promise<void> => {
  const events = await getEvents();
  const updated = events.map((e) => (e.id === id ? { ...e, status } : e));
  localStorage.setItem(KEYS.EVENTS, JSON.stringify(updated));
  logActivity('Status Updated', `Event ID ${id} status changed to ${status}`);
};

export const deleteEvent = async (id: string): Promise<void> => {
    const events = await getEvents();
    const filtered = events.filter(e => e.id !== id);
    localStorage.setItem(KEYS.EVENTS, JSON.stringify(filtered));
    logActivity('Event Deleted', `Deleted event ID ${id}`, 'warning');
};

// --- Photo Services ---
export const uploadMockPhotos = async (eventId: string, count: number): Promise<void> => {
  await delay(1500); // Simulate upload time
  const events = await getEvents();
  const targetEvent = events.find((e) => e.id === eventId);
  if (!targetEvent) throw new Error('Event not found');

  const newPhotos: Photo[] = Array.from({ length: count }).map((_, i) => {
    const seed = Date.now() + i;
    return {
      id: crypto.randomUUID(),
      url: `https://picsum.photos/seed/${seed}/1200/800`,
      previewUrl: `https://picsum.photos/seed/${seed}/600/400`,
      name: `IMG_${seed}.jpg`,
      isSelected: false,
      isFavorite: false,
      isRejected: false,
      comment: '',
    };
  });

  targetEvent.photos = [...targetEvent.photos, ...newPhotos];
  if(targetEvent.status === EventStatus.PENDING) targetEvent.status = EventStatus.OPEN;
  
  const updatedEvents = events.map((e) => (e.id === eventId ? targetEvent : e));
  localStorage.setItem(KEYS.EVENTS, JSON.stringify(updatedEvents));
  logActivity('Photos Uploaded', `Uploaded ${count} photos to event ${targetEvent.name}`, 'info');
};

// --- Profile & Settings Services ---
export const getStudioProfile = async (): Promise<StudioProfile> => {
    await delay(200);
    return JSON.parse(localStorage.getItem(KEYS.PROFILE) || '{}');
};

export const updateStudioProfile = async (profile: StudioProfile): Promise<void> => {
    await delay(500);
    localStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
    logActivity('Profile Updated', 'Studio profile details updated');
};

export const getAppSettings = async (): Promise<AppSettings> => {
    return JSON.parse(localStorage.getItem(KEYS.SETTINGS) || '{}');
};

export const updateAppSettings = async (settings: AppSettings): Promise<void> => {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
    logActivity('Settings Updated', 'Global application settings modified');
};


// --- Client Interaction Services ---
export const togglePhotoSelection = async (eventId: string, photoId: string, field: 'isSelected' | 'isFavorite' | 'isRejected'): Promise<void> => {
  const events = await getEvents();
  const eventIndex = events.findIndex((e) => e.id === eventId);
  if (eventIndex === -1) return;

  const photos = events[eventIndex].photos.map((p) => {
    if (p.id === photoId) {
      // Logic: Rejecting unselects. Selecting un-rejects.
      if (field === 'isRejected' && !p.isRejected) {
        return { ...p, isRejected: true, isSelected: false, isFavorite: false };
      }
      if (field === 'isSelected' && !p.isSelected) {
        return { ...p, isSelected: true, isRejected: false };
      }
      return { ...p, [field]: !p[field] };
    }
    return p;
  });

  events[eventIndex].photos = photos;
  localStorage.setItem(KEYS.EVENTS, JSON.stringify(events));
};

export const updatePhotoComment = async (eventId: string, photoId: string, comment: string): Promise<void> => {
  const events = await getEvents();
  const eventIndex = events.findIndex((e) => e.id === eventId);
  if (eventIndex === -1) return;

  events[eventIndex].photos = events[eventIndex].photos.map((p) => 
    p.id === photoId ? { ...p, comment } : p
  );

  localStorage.setItem(KEYS.EVENTS, JSON.stringify(events));
};

export const submitSelection = async (eventId: string): Promise<void> => {
  await delay(1000);
  await updateEventStatus(eventId, EventStatus.SELECTION_COMPLETED);
  logActivity('Client Selection', `Client submitted photos for event ID ${eventId}`, 'success');
};
