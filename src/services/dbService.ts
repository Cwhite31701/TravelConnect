import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = supabaseUrl && supabaseAnonKey 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null;

export interface Trip {
  id: string;
  user_id?: string;
  title: string;
  destination: string;
  start_date: string;
  end_date: string;
  budget: number;
  travelers: number;
  vacation_type: string;
  itinerary_data: any; 
  is_favorite: boolean;
  is_saved: boolean;
  created_at: string;
}

export interface FavoriteDestination {
  id: string;
  user_id?: string;
  destination_name: string;
  country: string;
  image_url: string;
  created_at: string;
}

export interface MemoryItem {
  id: string;
  user_id: string;
  category: 'hotel' | 'restaurant' | 'airline' | 'destination';
  name: string;
  metadata?: any;
  created_at: string;
}

const STORAGE_TRIPS_KEY = 'travel_connect_trips';
const STORAGE_FAVS_KEY = 'travel_connect_favorites';
const STORAGE_MEMORY_KEY = 'travel_connect_memories';

const getLocalTrips = (): Trip[] => {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(STORAGE_TRIPS_KEY);
  return raw ? JSON.parse(raw) : [];
};

const saveLocalTrips = (trips: Trip[]) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_TRIPS_KEY, JSON.stringify(trips));
};

const getLocalFavs = (): FavoriteDestination[] => {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(STORAGE_FAVS_KEY);
  return raw ? JSON.parse(raw) : [];
};

const saveLocalFavs = (favs: FavoriteDestination[]) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_FAVS_KEY, JSON.stringify(favs));
};

const getLocalMemories = (): MemoryItem[] => {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(STORAGE_MEMORY_KEY);
  return raw ? JSON.parse(raw) : [];
};

const saveLocalMemories = (mems: MemoryItem[]) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_MEMORY_KEY, JSON.stringify(mems));
};

export const dbService = {
  async saveTrip(tripInput: Omit<Trip, 'id' | 'created_at'> & { id?: string }): Promise<Trip> {
    const isEdit = !!tripInput.id;
    const finalTrip: Trip = {
      id: tripInput.id || crypto.randomUUID(),
      user_id: tripInput.user_id || 'anonymous',
      title: tripInput.title,
      destination: tripInput.destination,
      start_date: tripInput.start_date,
      end_date: tripInput.end_date,
      budget: tripInput.budget,
      travelers: tripInput.travelers,
      vacation_type: tripInput.vacation_type,
      itinerary_data: tripInput.itinerary_data,
      is_favorite: tripInput.is_favorite ?? false,
      is_saved: tripInput.is_saved ?? true,
      created_at: new Date().toISOString()
    };

    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('trips')
          .upsert(finalTrip)
          .select()
          .single();
        if (error) throw error;
        return data as Trip;
      } catch (err) {
        console.warn('Supabase save error, falling back to LocalStorage:', err);
      }
    }

    const trips = getLocalTrips();
    if (isEdit) {
      const idx = trips.findIndex(t => t.id === finalTrip.id);
      if (idx !== -1) {
        trips[idx] = { ...trips[idx], ...tripInput, itinerary_data: tripInput.itinerary_data };
      } else {
        trips.push(finalTrip);
      }
    } else {
      trips.push(finalTrip);
    }
    saveLocalTrips(trips);
    return finalTrip;
  },

  async getTrip(id: string): Promise<Trip | null> {
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('trips')
          .select('*')
          .eq('id', id)
          .single();
        if (!error && data) return data as Trip;
      } catch (err) {
        console.warn('Supabase fetch error, falling back to LocalStorage:', err);
      }
    }

    const trips = getLocalTrips();
    return trips.find(t => t.id === id) || null;
  },

  async getUserTrips(userId: string = 'anonymous'): Promise<Trip[]> {
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('trips')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });
        if (!error && data) return data as Trip[];
      } catch (err) {
        console.warn('Supabase query error, falling back to LocalStorage:', err);
      }
    }

    const trips = getLocalTrips();
    return trips.filter(t => t.user_id === userId).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  async deleteTrip(id: string): Promise<void> {
    if (supabase) {
      try {
        const { error } = await supabase
          .from('trips')
          .delete()
          .eq('id', id);
        if (!error) return;
      } catch (err) {
        console.warn('Supabase delete error, falling back to LocalStorage:', err);
      }
    }

    const trips = getLocalTrips();
    const filtered = trips.filter(t => t.id !== id);
    saveLocalTrips(filtered);
  },

  async toggleFavorite(id: string): Promise<Trip | null> {
    const trip = await this.getTrip(id);
    if (!trip) return null;
    
    const updatedTrip = { ...trip, is_favorite: !trip.is_favorite };
    return this.saveTrip(updatedTrip);
  },

  async saveFavoriteDestination(destination: Omit<FavoriteDestination, 'id' | 'created_at'>): Promise<FavoriteDestination> {
    const fav: FavoriteDestination = {
      id: crypto.randomUUID(),
      user_id: destination.user_id || 'anonymous',
      destination_name: destination.destination_name,
      country: destination.country,
      image_url: destination.image_url,
      created_at: new Date().toISOString()
    };

    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('saved_destinations')
          .insert(fav)
          .select()
          .single();
        if (!error && data) return data as FavoriteDestination;
      } catch (err) {
        console.warn('Supabase fav error, falling back to LocalStorage:', err);
      }
    }

    const favs = getLocalFavs();
    const exists = favs.some(f => f.destination_name.toLowerCase() === fav.destination_name.toLowerCase() && f.user_id === fav.user_id);
    if (!exists) {
      favs.push(fav);
      saveLocalFavs(favs);
    }
    return fav;
  },

  async getFavoriteDestinations(userId: string = 'anonymous'): Promise<FavoriteDestination[]> {
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('saved_destinations')
          .select('*')
          .eq('user_id', userId);
        if (!error && data) return data as FavoriteDestination[];
      } catch (err) {
        console.warn('Supabase fav query error, falling back to LocalStorage:', err);
      }
    }

    return getLocalFavs().filter(f => f.user_id === userId);
  },

  async removeFavoriteDestination(destinationName: string, userId: string = 'anonymous'): Promise<void> {
    if (supabase) {
      try {
        const { error } = await supabase
          .from('saved_destinations')
          .delete()
          .eq('user_id', userId)
          .eq('destination_name', destinationName);
        if (!error) return;
      } catch (err) {
        console.warn('Supabase fav delete error, falling back to LocalStorage:', err);
      }
    }

    const favs = getLocalFavs();
    const filtered = favs.filter(f => !(f.destination_name.toLowerCase() === destinationName.toLowerCase() && f.user_id === userId));
    saveLocalFavs(filtered);
  },

  /**
   * Travel Memory Services
   */
  async saveMemoryItem(item: Omit<MemoryItem, 'id' | 'created_at'>): Promise<MemoryItem> {
    const finalItem: MemoryItem = {
      id: crypto.randomUUID(),
      user_id: item.user_id || 'anonymous',
      category: item.category,
      name: item.name,
      metadata: item.metadata || {},
      created_at: new Date().toISOString()
    };

    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('travel_memories')
          .insert(finalItem)
          .select()
          .single();
        if (!error && data) return data as MemoryItem;
      } catch (err) {
        console.warn('Supabase memory save error, falling back to LocalStorage:', err);
      }
    }

    const mems = getLocalMemories();
    // Avoid exact duplicate matches in user's memory log
    const exists = mems.some(m => m.user_id === finalItem.user_id && m.category === finalItem.category && m.name.toLowerCase() === finalItem.name.toLowerCase());
    if (!exists) {
      mems.push(finalItem);
      saveLocalMemories(mems);
    }
    return finalItem;
  },

  async getMemoryItems(userId: string = 'anonymous'): Promise<MemoryItem[]> {
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('travel_memories')
          .select('*')
          .eq('user_id', userId);
        if (!error && data) return data as MemoryItem[];
      } catch (err) {
        console.warn('Supabase memory query error, falling back to LocalStorage:', err);
      }
    }

    return getLocalMemories().filter(m => m.user_id === userId);
  },

  async deleteMemoryItem(id: string): Promise<void> {
    if (supabase) {
      try {
        const { error } = await supabase
          .from('travel_memories')
          .delete()
          .eq('id', id);
        if (!error) return;
      } catch (err) {
        console.warn('Supabase memory delete error, falling back to LocalStorage:', err);
      }
    }

    const mems = getLocalMemories();
    const filtered = mems.filter(m => m.id !== id);
    saveLocalMemories(filtered);
  }
};
