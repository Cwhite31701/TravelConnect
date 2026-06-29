'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { dbService, Trip, FavoriteDestination, MemoryItem } from '@/services/dbService';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Compass, Calendar, DollarSign, Users, Trash2, Heart, Sparkles, 
  TrendingUp, ArrowRight, Bookmark, Sliders, History, BarChart3, 
  Search, Tag
} from 'lucide-react';
import confetti from 'canvas-confetti';

const POPULAR_DESTINATIONS = [
  { city: 'Paris', country: 'France', image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400&auto=format&fit=crop&q=80', tag: 'Romantic' },
  { city: 'Tokyo', country: 'Japan', image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=400&auto=format&fit=crop&q=80', tag: 'Modern' },
  { city: 'Maui', country: 'Hawaii', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&auto=format&fit=crop&q=80', tag: 'Nature' }
];

export default function Dashboard() {
  const { user, updatePreferences } = useAuth();
  const router = useRouter();
  const [activeSubTab, setActiveSubTab] = useState<'trips' | 'inspiration' | 'profile' | 'memory'>('trips');
  const [trips, setTrips] = useState<Trip[]>([]);
  const [favorites, setFavorites] = useState<FavoriteDestination[]>([]);
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Inspiration Engine states
  const [inspInput, setInspInput] = useState('');
  const [inspResults, setInspResults] = useState<Array<{ city: string; country: string; matchScore: number; reason: string; image: string }>>([]);
  const [inspLoading, setInspLoading] = useState(false);

  // Profile preferences form state
  const [prefBudgetMin, setPrefBudgetMin] = useState(1500);
  const [prefBudgetMax, setPrefBudgetMax] = useState(6000);
  const [prefWeather, setPrefWeather] = useState<'warm' | 'cool' | 'any'>('warm');
  const [prefBeachMtn, setPrefBeachMtn] = useState(30);
  const [prefHotelStyle, setPrefHotelStyle] = useState<any>('boutique');
  const [prefLuxury, setPrefLuxury] = useState(3);
  const [prefInterests, setPrefInterests] = useState<Record<string, boolean>>({
    coffee: true,
    hiking: false,
    museums: true,
    foodie: true,
    nightlife: true,
    family_travel: false,
    couples_travel: true,
    solo_travel: false
  });

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  useEffect(() => {
    if (user?.preferences) {
      const p = user.preferences;
      setPrefBudgetMin(p.budget_range[0]);
      setPrefBudgetMax(p.budget_range[1]);
      setPrefWeather(p.preferred_weather);
      setPrefBeachMtn(p.beach_vs_mountains);
      setPrefHotelStyle(p.hotel_style);
      setPrefLuxury(p.luxury_level);
      setPrefInterests(p.interests);
    }
  }, [user?.preferences]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const uid = user?.id || 'anonymous';
      const userTrips = await dbService.getUserTrips(uid);
      const userFavs = await dbService.getFavoriteDestinations(uid);
      const userMems = await dbService.getMemoryItems(uid);
      setTrips(userTrips);
      setFavorites(userFavs);
      setMemories(userMems);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePreferenceSave = async () => {
    try {
      const updatedPrefs = {
        budget_range: [prefBudgetMin, prefBudgetMax] as [number, number],
        preferred_weather: prefWeather,
        beach_vs_mountains: prefBeachMtn,
        luxury_level: prefLuxury,
        hotel_style: prefHotelStyle,
        favorite_airlines: user?.preferences?.favorite_airlines || ['JAL', 'Delta'],
        favorite_hotel_chains: user?.preferences?.favorite_hotel_chains || ['Aman', 'Hyatt'],
        interests: {
          coffee: prefInterests.coffee,
          hiking: prefInterests.hiking,
          museums: prefInterests.museums,
          foodie: prefInterests.foodie,
          nightlife: prefInterests.nightlife,
          family_travel: prefInterests.family_travel,
          couples_travel: prefInterests.couples_travel,
          solo_travel: prefInterests.solo_travel
        }
      };
      
      await updatePreferences(updatedPrefs);
      confetti({ particleCount: 50, spread: 80, origin: { y: 0.8 } });
      alert('Travel profile preferences updated successfully!');
    } catch (err) {
      console.error('Failed saving preferences:', err);
    }
  };

  const handleInspirationSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inspInput.trim()) return;
    setInspLoading(true);
    
    // Simulate AI ranking results
    await new Promise(r => setTimeout(r, 1200));
    const lower = inspInput.toLowerCase();
    
    let results = [];
    if (lower.includes('tropical') || lower.includes('warm') || lower.includes('beach')) {
      results = [
        { city: 'Maui', country: 'Hawaii, USA', matchScore: 98, reason: "Matches your preference for warm sun, scenic coastal drives, and five-star snorkeling bays.", image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&auto=format&fit=crop&q=80' },
        { city: 'Paris', country: 'France', matchScore: 72, reason: "Excellent summer weather (Paris Plages) but lacks natural tropical ocean elements.", image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400&auto=format&fit=crop&q=80' }
      ];
    } else if (lower.includes('food') || lower.includes('cheap') || lower.includes('budget')) {
      results = [
        { city: 'Tokyo', country: 'Japan', matchScore: 95, reason: "World-class street dining sets, convenience food, and cheap subway connections.", image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=400&auto=format&fit=crop&q=80' },
        { city: 'Paris', country: 'France', matchScore: 88, reason: "Outstanding bakery and bistro dining, fits within mid-tier budget allocations.", image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400&auto=format&fit=crop&q=80' }
      ];
    } else {
      // General results
      results = [
        { city: 'Paris', country: 'France', matchScore: 90, reason: "A perfect general escape combining art walks, bakeries, and romantic walks.", image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400&auto=format&fit=crop&q=80' },
        { city: 'Tokyo', country: 'Japan', matchScore: 89, reason: "Ultra-clean tech hubs and historical temples matching multiple vacation styles.", image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=400&auto=format&fit=crop&q=80' }
      ];
    }

    setInspResults(results);
    setInspLoading(false);
  };

  const handleBuildFromInsp = (city: string) => {
    const today = new Date();
    const start = new Date(today.setDate(today.getDate() + 14)).toISOString().split('T')[0];
    const end = new Date(today.setDate(today.getDate() + 7)).toISOString().split('T')[0];
    
    const query = new URLSearchParams({
      destination: city,
      budget: prefBudgetMax.toString(),
      startDate: start,
      endDate: end,
      travelers: '2',
      vacationType: prefInterests.hiking ? 'adventure' : 'relaxing'
    }).toString();

    router.push(`/planner?${query}`);
  };

  const handleDeleteTrip = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm('Delete this trip?')) {
      await dbService.deleteTrip(id);
      setTrips(prev => prev.filter(t => t.id !== id));
      confetti({ particleCount: 30, spread: 60 });
    }
  };

  const handleRecommendClick = (city: string) => {
    handleBuildFromInsp(city);
  };

  const handleRemoveMemory = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await dbService.deleteMemoryItem(id);
    setMemories(prev => prev.filter(m => m.id !== id));
  };

  return (
    <div className="relative min-h-[calc(100vh-64px)] bg-background text-foreground transition-colors p-6 sm:p-10 select-none">
      {/* lights */}
      <div className="absolute top-[5%] left-[-15%] h-[500px] w-[500px] rounded-full bg-primary/10 blur-[130px] pointer-events-none" />
      
      <div className="mx-auto max-w-7xl space-y-8">
        
        {/* Banner Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border/60 pb-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-extrabold tracking-tight">
              Dashboard Dossier
            </h1>
            <p className="text-sm text-muted-foreground">
              Calculated Personality: <span className="text-primary font-bold">{user?.travel_personality || 'Hidden Gem Hunter'}</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/compare"
              className="flex items-center gap-1.5 rounded-xl border border-border bg-card hover:bg-secondary py-2.5 px-4 text-xs font-semibold transition-colors cursor-pointer"
            >
              <BarChart3 className="h-4 w-4" />
              <span>Compare Destinations</span>
            </Link>
            <Link
              href="/"
              className="flex items-center gap-1.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary-hover py-2.5 px-5 text-xs font-semibold shadow-md transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Plan Vacation</span>
            </Link>
          </div>
        </div>

        {/* Sync Prompt if guest */}
        {!user && (
          <div className="p-4 rounded-2xl border border-primary/20 bg-primary/5 flex justify-between items-center gap-4 text-xs">
            <p className="text-muted-foreground font-medium flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-primary animate-pulse" />
              <span>Sign in to store profiles, favorite hotel chains, and historical memory maps.</span>
            </p>
            <Link href="/login" className="text-primary font-bold hover:underline">Log In</Link>
          </div>
        )}

        {/* Dashboard Tabs menu */}
        <div className="flex border-b border-border gap-2 overflow-x-auto no-scrollbar">
          {[
            { id: 'trips', label: 'My Planned Trips', icon: Compass },
            { id: 'inspiration', label: 'AI Inspiration Engine', icon: Sparkles },
            { id: 'profile', label: 'Travel Profile Preferences', icon: Sliders },
            { id: 'memory', label: 'Travel Memory Logs', icon: History }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id as any)}
                className={`flex items-center gap-1.5 py-3 px-4 border-b-2 font-bold text-xs tracking-wide whitespace-nowrap cursor-pointer transition-colors ${
                  activeSubTab === tab.id
                    ? 'border-primary text-primary font-extrabold'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Sub-tab panels */}
        <div className="min-h-[400px]">
          
          {/* TRIPS TAB */}
          {activeSubTab === 'trips' && (
            <div className="space-y-8 animate-fade-in">
              {loading ? (
                <div className="flex justify-center py-12">
                  <svg className="animate-spin h-8 w-8 text-primary" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" /></svg>
                </div>
              ) : trips.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {trips.map((trip) => (
                    <Link key={trip.id} href={`/trip/${trip.id}`} className="group block">
                      <motion.div
                        whileHover={{ y: -4 }}
                        className="h-full rounded-2xl border border-border bg-card shadow-sm hover:shadow-xl hover:border-primary/20 overflow-hidden transition-all flex flex-col justify-between"
                      >
                        <div>
                          <div className="h-32 bg-secondary relative overflow-hidden">
                            <img
                              src={trip.itinerary_data?.image || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=500&auto=format&fit=crop&q=80'}
                              alt={trip.destination}
                              className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                            <div className="absolute bottom-3 left-4 text-white">
                              <h3 className="font-bold text-base leading-tight">{trip.title}</h3>
                              <p className="text-[10px] text-slate-300 font-medium">{trip.destination}</p>
                            </div>
                          </div>

                          <div className="p-4 space-y-3">
                            <div className="flex items-center justify-between text-xs text-muted-foreground font-medium">
                              <div className="flex items-center gap-1">
                                <Calendar className="h-3.5 w-3.5" />
                                <span>{new Date(trip.start_date).toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Users className="h-3.5 w-3.5" />
                                <span>{trip.travelers} guests</span>
                              </div>
                            </div>

                            <div className="flex items-center justify-between text-xs font-semibold text-foreground pt-2 border-t border-border/40">
                              <span className="capitalize text-primary text-[10px] bg-primary/10 py-0.5 px-2 rounded-full font-bold">
                                {trip.vacation_type}
                              </span>
                              <span className="flex items-center">
                                <DollarSign className="h-3 w-3" />
                                {trip.budget.toLocaleString()}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="px-4 pb-4 flex justify-between items-center text-xs">
                          <span className="text-[9px] font-bold text-muted-foreground flex items-center gap-1">
                            <Tag className="h-3 w-3" />
                            {trip.itinerary_data?.dailyItinerary?.length || 7} days
                          </span>
                          <button
                            onClick={(e) => handleDeleteTrip(trip.id, e)}
                            className="p-1.5 rounded-lg border border-border text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </motion.div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 border border-dashed border-border rounded-3xl bg-secondary/10">
                  <Compass className="h-10 w-10 text-muted-foreground/60 mx-auto stroke-[1.5]" />
                  <h3 className="font-bold text-sm text-foreground mt-3">No Vacations Planned</h3>
                  <p className="text-xs text-muted-foreground mt-1 max-w-xs mx-auto">Create a custom trip dossier using the AI Planner concierge.</p>
                  <Link
                    href="/"
                    className="inline-flex items-center gap-2 rounded-xl bg-primary text-primary-foreground py-2 px-4 text-xs font-semibold hover:bg-primary-hover mt-4 transition-all"
                  >
                    <span>Plan A Trip Now</span>
                  </Link>
                </div>
              )}

              {/* Recommended grid */}
              <div className="space-y-4 pt-4 border-t border-border/60">
                <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Trending recommended escapes</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {POPULAR_DESTINATIONS.map(d => (
                    <div
                      key={d.city}
                      onClick={() => handleRecommendClick(d.city)}
                      className="group relative h-36 rounded-2xl overflow-hidden shadow-sm border border-border cursor-pointer"
                    >
                      <img src={d.image} alt={d.city} className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                      <span className="absolute top-3 left-3 text-[9px] font-bold text-primary bg-white py-0.5 px-2 rounded-full uppercase tracking-wider shadow">
                        {d.tag}
                      </span>
                      <div className="absolute bottom-3 left-4 text-white">
                        <h4 className="font-bold text-sm">{d.city}</h4>
                        <p className="text-[9px] text-slate-300">{d.country}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* INSPIRATION ENGINE TAB */}
          {activeSubTab === 'inspiration' && (
            <div className="space-y-6 animate-fade-in max-w-3xl">
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-foreground">AI Destination Inspiration Engine</h3>
                <p className="text-xs text-muted-foreground">Don't know where to go? Tell us what you have in mind (e.g. "I want somewhere tropical with good food under $4000") and we'll rank matches.</p>
              </div>

              <form onSubmit={handleInspirationSearch} className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    required
                    value={inspInput}
                    onChange={(e) => setInspInput(e.target.value)}
                    placeholder="e.g. I want somewhere tropical under $3000..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-secondary/35 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                  <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
                </div>
                <button
                  type="submit"
                  disabled={inspLoading || !inspInput.trim()}
                  className="rounded-xl bg-primary text-primary-foreground hover:bg-primary-hover px-5 text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {inspLoading ? 'Matching...' : 'Ask AI'}
                </button>
              </form>

              <div className="space-y-4 pt-2">
                {inspResults.map((res, idx) => (
                  <motion.div
                    key={res.city}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="p-4 border border-border bg-card/60 rounded-2xl flex flex-col sm:flex-row gap-4 items-start shadow-sm"
                  >
                    <img
                      src={res.image}
                      alt={res.city}
                      className="h-24 w-32 rounded-xl object-cover"
                    />
                    <div className="space-y-1 flex-1">
                      <div className="flex justify-between items-center">
                        <h4 className="font-extrabold text-sm text-foreground">{res.city}, {res.country}</h4>
                        <span className="text-[10px] font-black text-primary bg-primary/10 py-0.5 px-2.5 rounded-full">
                          {res.matchScore}% Match
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{res.reason}</p>
                      <button
                        onClick={() => handleBuildFromInsp(res.city)}
                        className="text-[10px] font-bold text-primary hover:underline pt-2 block"
                      >
                        Build this vacation plan now &rarr;
                      </button>
                    </div>
                  </motion.div>
                ))}
                {inspResults.length === 0 && !inspLoading && (
                  <div className="text-center py-10 border border-dashed border-border rounded-2xl text-muted-foreground text-xs font-semibold">
                    Ask the Inspiration Engine for tropical, foodie, beach, or cheap escapes.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TRAVEL PROFILE TAB */}
          {activeSubTab === 'profile' && (
            <div className="space-y-6 animate-fade-in max-w-2xl bg-card border border-border p-6 rounded-3xl shadow-sm">
              <div className="border-b border-border pb-4 flex justify-between items-center">
                <div>
                  <h3 className="font-extrabold text-base text-foreground">Travel Profile Preferences</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">Customize your sliders; your Travel Personality updates dynamically.</p>
                </div>
                <div className="text-[10px] font-black uppercase text-primary bg-primary/10 py-1 px-3 rounded-full border border-primary/20">
                  {user?.travel_personality || 'Hidden Gem Hunter'}
                </div>
              </div>

              {/* Sliders */}
              <div className="space-y-5">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold text-muted-foreground">
                    <span>Budget Limits (USD)</span>
                    <span className="text-foreground">${prefBudgetMin.toLocaleString()} - ${prefBudgetMax.toLocaleString()}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="range"
                      min="500"
                      max="4000"
                      step="100"
                      value={prefBudgetMin}
                      onChange={(e) => setPrefBudgetMin(Number(e.target.value))}
                      className="w-full accent-primary h-1.5 bg-secondary rounded-lg"
                    />
                    <input
                      type="range"
                      min="4001"
                      max="15000"
                      step="250"
                      value={prefBudgetMax}
                      onChange={(e) => setPrefBudgetMax(Number(e.target.value))}
                      className="w-full accent-primary h-1.5 bg-secondary rounded-lg"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground">Weather Style</label>
                    <select
                      value={prefWeather}
                      onChange={(e) => setPrefWeather(e.target.value as any)}
                      className="w-full bg-secondary border border-border rounded-xl py-2 px-3 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      <option value="warm">Warm Skies</option>
                      <option value="cool">Cool Mountain air</option>
                      <option value="any">No Preference</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground">Hotel Style</label>
                    <select
                      value={prefHotelStyle}
                      onChange={(e) => setPrefHotelStyle(e.target.value as any)}
                      className="w-full bg-secondary border border-border rounded-xl py-2 px-3 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      <option value="boutique">Boutique Design</option>
                      <option value="luxury">Luxury Palace</option>
                      <option value="resort">Beachfront Resort</option>
                      <option value="budget">Comfort Budget</option>
                      <option value="hostel">Social Hostel</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold text-muted-foreground">
                      <span>Beach vs Mountains</span>
                      <span className="text-foreground">{prefBeachMtn}% Mtn</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={prefBeachMtn}
                      onChange={(e) => setPrefBeachMtn(Number(e.target.value))}
                      className="w-full accent-primary h-1.5 bg-secondary rounded-lg"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold text-muted-foreground">
                      <span>Luxury Level</span>
                      <span className="text-foreground">{prefLuxury} Star</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      value={prefLuxury}
                      onChange={(e) => setPrefLuxury(Number(e.target.value))}
                      className="w-full accent-primary h-1.5 bg-secondary rounded-lg"
                    />
                  </div>
                </div>

                {/* Interests Checks */}
                <div className="space-y-2 pt-2">
                  <label className="block text-xs font-semibold text-muted-foreground">Vocation Interests</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    {Object.keys(prefInterests).map((key) => (
                      <label key={key} className="flex items-center gap-2 p-1.5 border border-border bg-secondary/20 rounded-xl hover:bg-secondary/40 cursor-pointer transition-colors">
                        <input
                          type="checkbox"
                          checked={prefInterests[key]}
                          onChange={(e) => setPrefInterests(prev => ({ ...prev, [key]: e.target.checked }))}
                          className="rounded text-primary border-border"
                        />
                        <span className="capitalize text-[10px] font-bold text-muted-foreground">{key.replace('_', ' ')}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <button
                  onClick={handlePreferenceSave}
                  className="w-full rounded-xl bg-primary text-primary-foreground py-2.5 px-4 text-xs font-bold hover:bg-primary-hover shadow-md transition-colors mt-4 cursor-pointer"
                >
                  Save Travel Profile & Recalculate Personality
                </button>
              </div>
            </div>
          )}

          {/* TRAVEL MEMORIES TAB */}
          {activeSubTab === 'memory' && (
            <div className="space-y-6 animate-fade-in max-w-4xl">
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-foreground">Travel Memory Logs</h3>
                <p className="text-xs text-muted-foreground">Your travel history builds automatically. We record hotel matches, flight bookings, and restaurants favorited from past generated trips.</p>
              </div>

              {memories.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {memories.map((mem) => (
                    <div
                      key={mem.id}
                      className="p-4 rounded-xl border border-border bg-card shadow-sm flex items-start justify-between hover:border-primary/10 transition-colors"
                    >
                      <div className="space-y-1">
                        <span className={`text-[8px] font-black uppercase tracking-wider py-0.5 px-2 rounded-full text-white ${
                          mem.category === 'hotel' ? 'bg-indigo-500' : mem.category === 'restaurant' ? 'bg-rose-500' : mem.category === 'airline' ? 'bg-sky-500' : 'bg-amber-500'
                        }`}>
                          {mem.category}
                        </span>
                        <h4 className="font-extrabold text-xs text-foreground mt-1.5 leading-tight">{mem.name}</h4>
                        {mem.metadata?.city && (
                          <span className="text-[10px] text-muted-foreground block">City: {mem.metadata.city}</span>
                        )}
                      </div>
                      <button
                        onClick={(e) => handleRemoveMemory(mem.id, e)}
                        className="p-1 text-muted-foreground hover:text-destructive rounded-lg hover:bg-destructive/10 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 border border-dashed border-border rounded-3xl bg-secondary/10">
                  <History className="h-10 w-10 text-muted-foreground/60 mx-auto stroke-[1.5]" />
                  <h3 className="font-bold text-sm text-foreground mt-3">No Memories Logged</h3>
                  <p className="text-xs text-muted-foreground mt-1 max-w-xs mx-auto">Build travel plans and check flight lists/hotels to log memories.</p>
                </div>
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  );
}

