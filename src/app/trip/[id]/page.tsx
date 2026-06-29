'use client';

import React, { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { dbService, Trip } from '@/services/dbService';
import { aiService } from '@/services/aiService';
import { useAuth } from '@/hooks/useAuth';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Heart, Share2, Printer, Copy, Users, DollarSign, Calendar, Compass, 
  ExternalLink, Sparkles, MapPin, Plane, Hotel as HotelIcon, 
  Map as MapIcon, CalendarDays, Award, Star, ShieldAlert, Sparkle, Mail,
  RotateCw, Footprints, Clock, Landmark, Eye, HeartHandshake, Zap, Sliders,
  TrendingUp, Camera, Sun, Moon, Info, Check, X
} from 'lucide-react';
import InteractiveMap from '@/components/InteractiveMap';
import confetti from 'canvas-confetti';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function TripPage({ params }: PageProps) {
  const { id } = use(params);
  const router = useRouter();
  const { user } = useAuth();
  
  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [regeneratingIndex, setRegeneratingIndex] = useState<string | null>(null);
  
  // Sort/Filter states
  const [activeTab, setActiveTab] = useState<'itinerary' | 'flights' | 'hotels' | 'todo' | 'events' | 'intelligence' | 'besttime' | 'gems' | 'info' | 'photography'>('itinerary');
  const [activeDay, setActiveDay] = useState(1);
  const [flightSort, setFlightSort] = useState<'price' | 'duration' | 'best'>('price');
  const [hotelFilter, setHotelFilter] = useState<string>('all');
  const [todoSubTab, setTodoSubTab] = useState<string>('tourist');
  
  // V3 Budget Optimizer states
  const [budgetRatio, setBudgetRatio] = useState(0.5); // boutique default
  const [optimizerExplanation, setOptimizerExplanation] = useState<string | null>(null);
  const [optimizing, setOptimizing] = useState(false);

  // V3 Drag and Drop index
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  // Modals / Sharing
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [friendEmail, setFriendEmail] = useState('');
  const [shareToast, setShareToast] = useState(false);

  useEffect(() => {
    fetchTripDetails();

    const handleUpdateEvent = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail?.tripId === id) {
        fetchTripDetails(false);
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('trip-updated', handleUpdateEvent);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('trip-updated', handleUpdateEvent);
      }
    };
  }, [id]);

  const fetchTripDetails = async (showLoader = true) => {
    if (showLoader) setLoading(true);
    try {
      const tripData = await dbService.getTrip(id);
      if (tripData) {
        setTrip(tripData);
      } else {
        router.push('/dashboard');
      }
    } catch (err) {
      console.error(err);
      router.push('/dashboard');
    } finally {
      if (showLoader) setLoading(false);
    }
  };

  const handleFavoriteToggle = async () => {
    if (!trip) return;
    const updated = await dbService.toggleFavorite(trip.id);
    if (updated) {
      setTrip(updated);
      if (updated.is_favorite) {
        confetti({ particleCount: 60, spread: 80, origin: { y: 0.8 } });
      }
    }
  };

  const handleShareLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setShareToast(true);
      setTimeout(() => setShareToast(false), 2500);
    }
  };

  const handleInviteFriend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!friendEmail.trim()) return;
    confetti({ particleCount: 30, spread: 60, colors: ['#6366f1', '#a855f7'] });
    alert(`Invite sent to ${friendEmail}!`);
    setFriendEmail('');
    setInviteModalOpen(false);
  };

  const handleDuplicateTrip = async () => {
    if (!trip) return;
    try {
      const duplicated = await dbService.saveTrip({
        user_id: trip.user_id,
        title: `Copy of ${trip.title}`,
        destination: trip.destination,
        start_date: trip.start_date,
        end_date: trip.end_date,
        budget: trip.budget,
        travelers: trip.travelers,
        vacation_type: trip.vacation_type,
        itinerary_data: trip.itinerary_data,
        is_favorite: false,
        is_saved: true
      });
      
      confetti({ particleCount: 100, spread: 100, origin: { y: 0.5 } });
      router.push(`/trip/${duplicated.id}`);
    } catch (err) {
      console.error(err);
    }
  };

  // V2 Itinerary item regeneration hook
  const handleRegenerateItem = async (day: number, itemType: string, itemTime: string, idx: number) => {
    if (!trip) return;
    const key = `day-${day}-idx-${idx}`;
    setRegeneratingIndex(key);
    
    try {
      const { updatedTripData, replacedItemName } = await aiService.regenerateItineraryItem({
        trip,
        day,
        itemType,
        itemTime
      });

      const saved = await dbService.saveTrip({
        ...trip,
        itinerary_data: updatedTripData
      });

      setTrip(saved);
      confetti({ particleCount: 20, spread: 45, origin: { y: 0.8 } });
    } catch (e) {
      console.error('Failed item regeneration:', e);
    } finally {
      setRegeneratingIndex(null);
    }
  };

  // V3 Budget Optimizer logic
  const handleBudgetRebalance = async (ratioVal: number) => {
    if (!trip) return;
    setBudgetRatio(ratioVal);
    setOptimizing(true);
    try {
      const { updatedTripData, explanation } = await aiService.rebalanceItineraryBudget(trip.itinerary_data, ratioVal);
      
      const saved = await dbService.saveTrip({
        ...trip,
        itinerary_data: updatedTripData
      });

      setTrip(saved);
      setOptimizerExplanation(explanation);
      confetti({ particleCount: 40, spread: 70, origin: { y: 0.85 } });
    } catch (err) {
      console.error('Budget rebalancing error:', err);
    } finally {
      setOptimizing(false);
    }
  };

  // V3 Draggable Timeline Events (HTML5 Native Drag Drop)
  const handleDragStart = (idx: number) => {
    setDragIndex(idx);
  };

  const handleDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault(); // Required to allow drop
  };

  const handleDrop = async (targetIdx: number) => {
    if (dragIndex === null || dragIndex === targetIdx || !trip) return;
    
    const itinerary = JSON.parse(JSON.stringify(trip.itinerary_data));
    const dayObj = itinerary.dailyItinerary.find((d: any) => d.day === activeDay);
    if (!dayObj) return;

    // Swap items
    const itemsList = [...dayObj.items];
    const draggedItem = itemsList[dragIndex];
    itemsList.splice(dragIndex, 1);
    itemsList.splice(targetIdx, 0, draggedItem);

    // Recalculate walking transit durations
    itemsList.forEach((item, index) => {
      if (index === 0) {
        item.walkingDistance = "0.1 miles";
        item.estimatedTime = "45 mins";
      } else {
        const distanceVal = 0.1 + (index * 0.1);
        item.walkingDistance = `${distanceVal.toFixed(1)} miles`;
        item.estimatedTime = `${Math.round(distanceVal * 15)} mins`;
      }
    });

    dayObj.items = itemsList;

    // Save update
    const saved = await dbService.saveTrip({
      ...trip,
      itinerary_data: itinerary
    });

    setTrip(saved);
    setDragIndex(null);
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[500px]">
        <div className="text-center space-y-3">
          <svg className="animate-spin h-8 w-8 text-primary mx-auto" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" /></svg>
          <p className="text-xs text-muted-foreground">Compiling intelligence profiles...</p>
        </div>
      </div>
    );
  }

  if (!trip || !trip.itinerary_data) return null;

  const data = trip.itinerary_data;

  // Flights sorting
  const sortedFlights = [...(data.flights || [])].sort((a, b) => {
    if (flightSort === 'price') return a.price - b.price;
    if (flightSort === 'duration') {
      const getMins = (d: string) => {
        const h = d.match(/(\d+)h/);
        const m = d.match(/(\d+)m/);
        return (h ? Number(h[1]) * 60 : 0) + (m ? Number(m[1]) : 0);
      };
      return getMins(a.duration) - getMins(b.duration);
    }
    return (a.price * 1.5) - (b.price * 1.2);
  });

  // Hotel filters
  const filteredHotels = [...(data.hotels || [])].filter((h: any) => {
    if (hotelFilter === 'all') return true;
    if (hotelFilter === 'budget') return h.price < 200 || h.category === 'budget' || h.category === 'hostel';
    if (hotelFilter === 'luxury') return h.price >= 500 || h.category === 'luxury' || h.category === 'resort';
    return h.category === hotelFilter;
  });

  // Coordinates pinning
  const getMapPins = (): any[] => {
    const pins: any[] = [];
    
    if (activeTab === 'itinerary') {
      const currentDayData = data.dailyItinerary?.find((d: any) => d.day === activeDay);
      if (currentDayData) {
        currentDayData.items.forEach((item: any, idx: number) => {
          pins.push({
            id: `day-${activeDay}-item-${idx}`,
            name: item.name,
            lat: item.coordinates?.lat || data.baseLat,
            lng: item.coordinates?.lng || data.baseLng,
            type: item.type === 'breakfast' || item.type === 'lunch' || item.type === 'dinner' ? 'restaurant' : item.type === 'hotel' ? 'hotel' : item.type === 'nightlife' ? 'event' : 'sight',
            description: item.description
          });
        });
      }
    } else if (activeTab === 'hotels') {
      filteredHotels.forEach((h: any, idx: number) => {
        pins.push({
          id: `hotel-${idx}`,
          name: h.name,
          lat: h.coordinates?.lat || data.baseLat,
          lng: h.coordinates?.lng || data.baseLng,
          type: 'hotel',
          rating: h.rating,
          price: h.price,
          description: h.distance
        });
      });
    } else if (activeTab === 'todo') {
      const actCategory = data.activities?.[todoSubTab] || data.activities || [];
      const safeAct = Array.isArray(actCategory) ? actCategory : Object.values(actCategory).flat();
      safeAct.forEach((act: any, idx: number) => {
        pins.push({
          id: `todo-${idx}`,
          name: act.name,
          lat: act.coordinates?.lat || data.baseLat,
          lng: act.coordinates?.lng || data.baseLng,
          type: 'sight',
          rating: act.rating,
          description: act.description
        });
      });
    } else if (activeTab === 'gems') {
      data.hiddenGems?.forEach((gem: any, idx: number) => {
        pins.push({
          id: `gem-${idx}`,
          name: gem.name,
          lat: gem.coordinates?.lat || data.baseLat,
          lng: gem.coordinates?.lng || data.baseLng,
          type: 'sight',
          description: gem.description
        });
      });
    }

    if (pins.length === 0) {
      pins.push({
        id: 'base-marker',
        name: trip.destination,
        lat: data.baseLat || 48.8566,
        lng: data.baseLng || 2.3522,
        type: 'sight',
        description: 'Base Coordinates'
      });
    }
    return pins;
  };

  // CSS/SVG sparkline chart renderer
  const renderIntelligenceTrendSparkline = (values: number[], label: string) => {
    const width = 120;
    const height = 30;
    const points = values.map((val, idx) => {
      const x = (idx / (values.length - 1)) * width;
      const y = height - (val / 10) * height;
      return `${x},${y}`;
    }).join(' ');

    return (
      <div className="flex items-center justify-between text-[10px] font-semibold text-muted-foreground p-1 border border-border/20 rounded-lg bg-secondary/15">
        <span className="w-12 truncate">{label}</span>
        <svg className="w-20 h-6" viewBox={`0 0 ${width} ${height}`}>
          <polyline fill="none" stroke="#6366f1" strokeWidth="2" points={points} />
        </svg>
      </div>
    );
  };

  return (
    <div className="relative min-h-[calc(100vh-64px)] bg-background text-foreground transition-colors p-4 sm:p-8 select-none">
      
      {/* V3 Budget Optimizer Alert Banner */}
      <AnimatePresence>
        {optimizerExplanation && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mx-auto max-w-7xl mb-4 p-4 border border-primary/20 bg-primary/5 rounded-2xl flex items-center justify-between text-xs font-semibold gap-3"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="h-4.5 w-4.5 text-primary animate-pulse" />
              <p className="text-foreground leading-relaxed italic">
                {optimizerExplanation}
              </p>
            </div>
            <button
              onClick={() => setOptimizerExplanation(null)}
              className="p-1 rounded-lg hover:bg-secondary text-muted-foreground cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Panel */}
      <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Main Column */}
        <div className="lg:col-span-8 space-y-6">
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border/60 pb-6 print:hidden">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/10 py-1 px-3 rounded-full flex items-center gap-1 w-fit">
                <Sparkles className="h-3 w-3" />
                <span>Vacation Dossier v3.0</span>
              </span>
              <h1 className="text-3xl font-extrabold tracking-tight mt-2 flex items-center gap-2">
                <span>{trip.title}</span>
              </h1>
              <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-1 font-medium">
                <Calendar className="h-3.5 w-3.5" />
                <span>{trip.destination} • {new Date(trip.start_date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })} - {new Date(trip.end_date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleFavoriteToggle}
                className={`p-2 rounded-xl border border-border cursor-pointer transition-colors ${
                  trip.is_favorite 
                    ? 'bg-red-500/10 border-red-500/30 text-red-500 hover:bg-red-500/20' 
                    : 'bg-card text-muted-foreground hover:text-foreground hover:bg-secondary'
                }`}
              >
                <Heart className={`h-4.5 w-4.5 ${trip.is_favorite ? 'fill-red-500' : ''}`} />
              </button>

              <button
                onClick={handleShareLink}
                className="p-2 rounded-xl border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer transition-colors"
              >
                <Share2 className="h-4.5 w-4.5" />
              </button>

              <button
                onClick={handlePrint}
                className="p-2 rounded-xl border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer transition-colors"
              >
                <Printer className="h-4.5 w-4.5" />
              </button>

              <button
                onClick={() => setInviteModalOpen(true)}
                className="p-2.5 rounded-xl border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-secondary text-xs font-semibold cursor-pointer transition-colors flex items-center gap-1.5"
              >
                <Users className="h-4 w-4" />
                <span>Invite</span>
              </button>

              <button
                onClick={handleDuplicateTrip}
                className="p-2.5 rounded-xl border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-secondary text-xs font-semibold cursor-pointer transition-colors flex items-center gap-1.5"
              >
                <Copy className="h-4 w-4" />
                <span>Duplicate</span>
              </button>
            </div>
          </div>

          <div className="hidden print:block border-b border-black pb-4 mb-4">
            <h1 className="text-4xl font-extrabold">{trip.title}</h1>
            <p className="text-sm font-semibold">{trip.destination} | {trip.start_date} to {trip.end_date}</p>
            <p className="text-xs text-muted-foreground mt-1">{trip.travelers} Guests • Budget: ${trip.budget.toLocaleString()}</p>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl border border-border bg-card shadow-sm flex flex-col justify-between">
              <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Estimated Cost</span>
              <span className="text-xl font-bold mt-1 text-foreground">${data.estimatedBudget?.total.toLocaleString()}</span>
            </div>
            <div className="p-4 rounded-2xl border border-border bg-card shadow-sm flex flex-col justify-between">
              <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Assigned Budget</span>
              <span className="text-xl font-bold mt-1 text-primary">${trip.budget.toLocaleString()}</span>
            </div>
            <div className="p-4 rounded-2xl border border-border bg-card shadow-sm flex flex-col justify-between">
              <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Travelers</span>
              <span className="text-xl font-bold mt-1 text-foreground">{trip.travelers} Guest{trip.travelers > 1 ? 's' : ''}</span>
            </div>
            <div className="p-4 rounded-2xl border border-border bg-card shadow-sm flex flex-col justify-between">
              <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Style Preference</span>
              <span className="text-xs font-extrabold uppercase mt-1.5 text-indigo-500 bg-indigo-500/10 px-2 py-0.5 rounded-md w-fit">
                {trip.vacation_type}
              </span>
            </div>
          </div>

          {/* AI Explainability Recommendation (V3 Score Explainability) */}
          <div className="p-5 rounded-2xl border border-primary/20 bg-primary/5 shadow-sm space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
              <Award className="h-4.5 w-4.5 text-primary animate-pulse" />
              <span>Travel Connect Intelligence Card</span>
            </h3>
            <p className="text-sm text-foreground leading-relaxed italic">
              "{data.travelConnectScore?.recommendation || data.summary}"
            </p>
          </div>

          {/* Navigation Tab Menu */}
          <div className="flex border-b border-border/80 overflow-x-auto gap-2 no-scrollbar print:hidden">
            {[
              { id: 'itinerary', label: 'Timeline Board', icon: Compass },
              { id: 'flights', label: 'Optimal Flights', icon: Plane },
              { id: 'hotels', label: 'Hotel Matches', icon: HotelIcon },
              { id: 'todo', label: 'Things to Do', icon: MapIcon },
              { id: 'events', label: 'Local Events', icon: CalendarDays },
              { id: 'intelligence', label: 'Intelligence Scores', icon: Landmark },
              { id: 'besttime', label: 'Best Time to Visit', icon: Eye },
              { id: 'gems', label: 'Hidden Gems', icon: HeartHandshake },
              { id: 'photography', label: 'Instagram Worthiness', icon: Camera },
              { id: 'info', label: 'Travel Guide', icon: Award }
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-1.5 py-3 px-4 border-b-2 font-semibold text-xs tracking-wide whitespace-nowrap cursor-pointer transition-all ${
                    activeTab === tab.id
                      ? 'border-primary text-primary font-bold'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Body panels */}
          <div className="min-h-[400px]">
            
            {/* ITINERARY TAB (V3 Draggable Timeline) */}
            {activeTab === 'itinerary' && (
              <div className="space-y-6 animate-fade-in">
                
                {/* Days selectors */}
                <div className="flex items-center justify-between overflow-x-auto pb-2 no-scrollbar print:hidden">
                  <div className="flex gap-2">
                    {data.dailyItinerary?.map((day: any) => (
                      <button
                        key={day.day}
                        onClick={() => setActiveDay(day.day)}
                        className={`flex-shrink-0 h-10 w-20 rounded-xl border flex flex-col items-center justify-center cursor-pointer transition-colors ${
                          activeDay === day.day
                            ? 'border-primary bg-primary/10 text-primary font-bold shadow'
                            : 'border-border bg-card text-muted-foreground hover:text-foreground hover:bg-secondary'
                        }`}
                      >
                        <span className="text-[9px] uppercase font-bold">Day</span>
                        <span className="text-sm font-bold mt-0.5">{day.day}</span>
                      </button>
                    ))}
                  </div>

                  <span className="text-[9px] font-bold text-muted-foreground flex items-center gap-1.5 bg-secondary/40 py-1.5 px-3 border border-border/40 rounded-xl">
                    <Info className="h-3.5 w-3.5 text-primary" />
                    <span>Drag items to re-organize transportation timings</span>
                  </span>
                </div>

                {/* Day Slots Draggable List */}
                <div className="space-y-4">
                  {data.dailyItinerary?.find((d: any) => d.day === activeDay)?.items.map((item: any, idx: number) => {
                    const isRegenerating = regeneratingIndex === `day-${activeDay}-idx-${idx}`;
                    
                    return (
                      <div
                        key={idx}
                        draggable={true}
                        onDragStart={() => handleDragStart(idx)}
                        onDragOver={(e) => handleDragOver(e, idx)}
                        onDrop={() => handleDrop(idx)}
                        className="p-4 rounded-2xl border border-border bg-card shadow-sm flex flex-col sm:flex-row justify-between items-start gap-4 hover:border-primary/15 transition-all cursor-grab active:cursor-grabbing"
                      >
                        <div className="space-y-1.5 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] font-bold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full uppercase">
                              {item.time}
                            </span>
                            <span className="text-[8px] font-bold uppercase tracking-wider text-muted-foreground bg-secondary px-2 py-0.5 rounded">
                              {item.type}
                            </span>
                          </div>
                          
                          <h4 className="font-extrabold text-sm text-foreground mt-1">
                            {item.name}
                          </h4>
                          <p className="text-xs text-muted-foreground leading-relaxed">{item.description}</p>
                          
                          <div className="flex flex-wrap items-center gap-4 text-[10px] text-muted-foreground pt-1.5 font-medium">
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                              {item.location}
                            </span>
                            {item.walkingDistance && (
                              <span className="flex items-center gap-1 text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-md font-bold">
                                <Footprints className="h-3.5 w-3.5" />
                                {item.walkingDistance}
                              </span>
                            )}
                            {item.estimatedTime && (
                              <span className="flex items-center gap-1 text-indigo-500 bg-indigo-500/10 px-2 py-0.5 rounded-md font-bold">
                                <Clock className="h-3.5 w-3.5" />
                                {item.estimatedTime}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Cost & Refresh items controls */}
                        <div className="text-right flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto border-t sm:border-t-0 border-border/50 pt-2 sm:pt-0">
                          <span className="text-xs font-bold text-foreground">
                            {item.cost === 0 ? 'Free' : `$${item.cost}`}
                          </span>
                          
                          <button
                            onClick={() => handleRegenerateItem(activeDay, item.type, item.time, idx)}
                            disabled={isRegenerating}
                            className="p-1 rounded hover:bg-secondary text-muted-foreground hover:text-primary transition-colors cursor-pointer mt-1 flex items-center gap-1"
                            title="Regenerate this item"
                          >
                            <RotateCw className={`h-3 w-3 ${isRegenerating ? 'animate-spin text-primary' : ''}`} />
                            <span className="text-[8px] font-bold uppercase">Regen</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* FLIGHTS TAB */}
            {activeTab === 'flights' && (
              <div className="space-y-6 animate-fade-in">
                <div className="flex justify-between items-center print:hidden">
                  <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Flight Options</span>
                  <div className="flex items-center gap-1 border border-border bg-card p-1 rounded-xl">
                    {[
                      { id: 'price', label: 'Price' },
                      { id: 'duration', label: 'Fastest' },
                      { id: 'best', label: 'Best Overall' }
                    ].map(opt => (
                      <button
                        key={opt.id}
                        onClick={() => setFlightSort(opt.id as any)}
                        className={`text-[10px] py-1 px-3.5 rounded-lg font-bold cursor-pointer transition-colors ${
                          flightSort === opt.id
                            ? 'bg-primary text-primary-foreground shadow-sm'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  {sortedFlights.map((f: any, idx: number) => (
                    <div
                      key={idx}
                      className="p-5 rounded-2xl border border-border bg-card shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4 hover:border-primary/10 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-secondary flex items-center justify-center text-primary border border-border/50">
                          <Plane className="h-5 w-5" />
                        </div>
                        <div>
                          <h4 className="font-extrabold text-sm text-foreground">{f.airline}</h4>
                          <p className="text-[10px] text-muted-foreground mt-0.5">Non-stop • Cabin Seat</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-6 sm:gap-10 text-center">
                        <div>
                          <span className="text-[10px] text-muted-foreground block font-medium">Schedule</span>
                          <span className="font-bold text-xs text-foreground mt-0.5 block">{f.departureTime} - {f.arrivalTime}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-muted-foreground block font-medium">Duration</span>
                          <span className="font-bold text-xs text-foreground mt-0.5 block">{f.duration}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-muted-foreground block font-medium">Layovers</span>
                          <span className="font-bold text-xs text-foreground mt-0.5 block">{f.layovers === 0 ? 'Direct' : `${f.layovers} stop`}</span>
                        </div>
                      </div>

                      <div className="text-right sm:border-l border-border/60 sm:pl-6 w-full sm:w-auto flex sm:flex-col justify-between sm:justify-start items-center sm:items-end gap-1">
                        <span className="text-xs text-muted-foreground font-medium hidden sm:block">Per passenger</span>
                        <span className="text-lg font-black text-foreground">${f.price}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* HOTELS TAB */}
            {activeTab === 'hotels' && (
              <div className="space-y-6 animate-fade-in">
                <div className="flex justify-between items-center overflow-x-auto pb-1 no-scrollbar print:hidden">
                  <div className="flex items-center gap-1 border border-border bg-card p-1 rounded-xl">
                    {[
                      { id: 'all', label: 'All Match' },
                      { id: 'budget', label: 'Budget' },
                      { id: 'luxury', label: 'Luxury' },
                      { id: 'boutique', label: 'Boutique' },
                      { id: 'resort', label: 'Resort' }
                    ].map(filt => (
                      <button
                        key={filt.id}
                        onClick={() => setHotelFilter(filt.id)}
                        className={`text-[10px] py-1 px-3 rounded-lg font-bold whitespace-nowrap cursor-pointer transition-colors ${
                          hotelFilter === filt.id
                            ? 'bg-primary text-primary-foreground shadow-sm'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        {filt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {filteredHotels.map((h: any, idx: number) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-border bg-card shadow-sm hover:shadow-xl hover:border-primary/10 overflow-hidden flex flex-col justify-between"
                    >
                      <div className="h-44 relative bg-secondary">
                        <img
                          src={h.photo}
                          alt={h.name}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute top-3 left-3 bg-black/60 backdrop-blur text-white text-[9px] font-bold py-0.5 px-2 rounded-full uppercase tracking-wider">
                          {h.category}
                        </div>
                        <div className="absolute bottom-3 right-3 bg-primary text-primary-foreground text-[10px] font-black py-1 px-2.5 rounded-lg shadow-md">
                          ${h.price}/night
                        </div>
                      </div>

                      <div className="p-4 space-y-3">
                        <div>
                          <div className="flex justify-between items-center">
                            <h4 className="font-extrabold text-sm text-foreground line-clamp-1">{h.name}</h4>
                            <div className="flex items-center gap-0.5 text-amber-500 font-extrabold text-xs">
                              <Star className="h-3.5 w-3.5 fill-amber-500" />
                              <span>{h.rating}</span>
                            </div>
                          </div>
                          <p className="text-[10px] text-muted-foreground flex items-center gap-1 mt-1 font-medium">
                            <MapPin className="h-3 w-3" />
                            {h.distance}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-1 pt-1.5 border-t border-border/40">
                          {h.amenities?.map((am: string) => (
                            <span key={am} className="text-[8px] font-bold text-muted-foreground bg-secondary py-0.5 px-2 rounded-md uppercase">
                              {am}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* THINGS TO DO TAB */}
            {activeTab === 'todo' && (
              <div className="space-y-6 animate-fade-in">
                <div className="flex gap-1.5 overflow-x-auto pb-1.5 no-scrollbar print:hidden">
                  {[
                    { id: 'tourist', label: 'Sights', emoji: '🏰' },
                    { id: 'relaxing', label: 'Relaxing', emoji: '🌴' },
                    { id: 'local', label: 'Local Vibe', emoji: '🏺' },
                    { id: 'gems', label: 'Hidden Gems', emoji: '💎' },
                    { id: 'food', label: 'Food', emoji: '🍜' },
                    { id: 'shopping', label: 'Shopping', emoji: '🛍️' },
                    { id: 'nature', label: 'Nature', emoji: '🌲' },
                    { id: 'nightlife', label: 'Nightlife', emoji: '💃' },
                    { id: 'adventure', label: 'Adventure', emoji: '⛰️' }
                  ].map(sub => (
                    <button
                      key={sub.id}
                      onClick={() => setTodoSubTab(sub.id)}
                      className={`flex-shrink-0 flex items-center gap-1 text-[10px] font-bold py-1.5 px-3.5 border rounded-xl cursor-pointer transition-colors ${
                        todoSubTab === sub.id
                          ? 'border-primary bg-primary/10 text-primary font-bold'
                          : 'border-border bg-card text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      <span>{sub.emoji}</span>
                      <span>{sub.label}</span>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {(() => {
                    const actCategory = data.activities?.[todoSubTab] || data.activities || [];
                    const safeAct = Array.isArray(actCategory) ? actCategory : Object.values(actCategory).flat();
                    
                    return safeAct.map((act: any, idx: number) => (
                      <div
                        key={idx}
                        className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden flex flex-col justify-between hover:border-primary/10 transition-colors"
                      >
                        <div className="h-40 relative bg-secondary">
                          <img
                            src={act.photo}
                            alt={act.name}
                            className="h-full w-full object-cover"
                          />
                          <div className="absolute top-3 left-3 bg-black/60 backdrop-blur text-white text-[9px] font-bold py-0.5 px-2 rounded-full uppercase tracking-wider">
                            {act.timeNeeded}
                          </div>
                          <div className="absolute bottom-3 right-3 bg-black/70 text-white text-[10px] font-bold py-1 px-2.5 rounded-lg">
                            {act.cost === 0 ? 'Free' : `$${act.cost}`}
                          </div>
                        </div>

                        <div className="p-4 space-y-2">
                          <div className="flex justify-between items-center">
                            <h4 className="font-extrabold text-sm text-foreground line-clamp-1">{act.name}</h4>
                            <div className="flex items-center gap-0.5 text-amber-500 font-extrabold text-xs">
                              <Star className="h-3.5 w-3.5 fill-amber-500" />
                              <span>{act.rating}</span>
                            </div>
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">{act.description}</p>
                          
                          <div className="flex items-center justify-between pt-2 border-t border-border/40 text-[9px] text-muted-foreground font-semibold">
                            <span className="flex items-center gap-1 uppercase">
                              <MapPin className="h-3 w-3 text-muted-foreground" />
                              {act.distance}
                            </span>
                            <a href={act.mapsLink} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-0.5 print:hidden">
                              <span>Maps Link</span>
                              <ExternalLink className="h-2.5 w-2.5" />
                            </a>
                          </div>
                        </div>
                      </div>
                    ));
                  })()}
                </div>
              </div>
            )}

            {/* LOCAL EVENTS TAB */}
            {activeTab === 'events' && (
              <div className="space-y-4 animate-fade-in">
                {data.events?.map((ev: any, idx: number) => (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl border border-border bg-card shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4 hover:border-primary/10 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-secondary flex items-center justify-center text-primary font-bold border border-border/50 text-sm">
                        🎉
                      </div>
                      <div>
                        <h4 className="font-extrabold text-sm text-foreground">{ev.name}</h4>
                        <span className="text-[8px] font-bold text-primary bg-primary/10 py-0.5 px-2 rounded-full uppercase tracking-wider mt-1 inline-block">
                          {ev.category}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-8 text-center sm:text-left">
                      <div>
                        <span className="text-[10px] text-muted-foreground block font-medium">Date & Time</span>
                        <span className="font-bold text-xs text-foreground mt-0.5 block">{ev.date} at {ev.time}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-muted-foreground block font-medium">Location Venue</span>
                        <span className="font-semibold text-xs text-muted-foreground mt-0.5 block truncate max-w-[150px]">{ev.location}</span>
                      </div>
                    </div>

                    <div className="text-right sm:border-l border-border/60 sm:pl-6 w-full sm:w-auto flex sm:flex-col justify-between sm:justify-start items-center sm:items-end gap-1">
                      <span className="text-[10px] text-muted-foreground font-medium hidden sm:block">Admission Ticket</span>
                      <span className="text-base font-black text-foreground">{ev.price === 0 ? 'Free Entry' : `$${ev.price}`}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* DESTINATION INTELLIGENCE TAB (V3 Score Cards + Line Charts) */}
            {activeTab === 'intelligence' && (
              <div className="space-y-6 animate-fade-in">
                <div className="p-5 rounded-2xl border border-border bg-card/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h3 className="text-sm font-bold text-foreground">Destination Intelligence Dossier</h3>
                    <p className="text-[10px] text-muted-foreground">Dynamic factors calculation matrices covering climate indexes, PM2.5, and seasonal densities.</p>
                  </div>
                  <div className="flex flex-col gap-1.5 text-xs">
                    {renderIntelligenceTrendSparkline([4, 6, 8, 9, 8, 5], 'UV Index')}
                    {renderIntelligenceTrendSparkline([3, 5, 8, 9.8, 9.5, 7], 'Sunset')}
                    {renderIntelligenceTrendSparkline([10, 15, 20, 26, 24, 21], 'Ocean Temp')}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                  {[
                    { label: 'Overall score', val: data.intelligence?.overallScore || 90 },
                    { label: 'Weather Climate', val: data.intelligence?.weather || 85 },
                    { label: 'Safety Index', val: data.intelligence?.safety || 90 },
                    { label: 'Walkability', val: data.intelligence?.walkability || 80 },
                    { label: 'Affordability', val: data.intelligence?.affordability || 70 },
                    { label: 'Food Rating', val: data.intelligence?.food || 95 },
                    { label: 'Nightlife Vibe', val: data.intelligence?.nightlife || 80 },
                    { label: 'Photography score', val: data.intelligence?.photography || 90 },
                    { label: 'Air Quality (AQI)', val: data.intelligence?.airQualityIndex ? Math.round(data.intelligence.airQualityIndex / 5) : 80 },
                    { label: 'Rain Probability', val: data.intelligence?.rainProbability || 20 },
                    { label: 'Romantic Vibe', val: data.intelligence?.romantic || 85 },
                    { label: 'Adventure Index', val: data.intelligence?.adventure || 75 }
                  ].map(score => (
                    <div key={score.label} className="p-4 rounded-2xl border border-border bg-card shadow-sm space-y-3 text-center">
                      <span className="text-[10px] font-bold text-muted-foreground block uppercase tracking-wider">{score.label}</span>
                      
                      <div className="relative flex items-center justify-center mx-auto h-20 w-20">
                        <svg className="w-full h-full transform -rotate-90">
                          <circle cx="40" cy="40" r="34" className="stroke-secondary fill-transparent" strokeWidth="6" />
                          <circle cx="40" cy="40" r="34" className="stroke-primary fill-transparent" strokeWidth="6"
                            strokeDasharray={2 * Math.PI * 34}
                            strokeDashoffset={2 * Math.PI * 34 * (1 - score.val / 100)}
                            strokeLinecap="round"
                          />
                        </svg>
                        <span className="absolute text-sm font-black text-foreground">{score.val}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* BEST TIME TO VISIT TAB (V3 month recommendations engine) */}
            {activeTab === 'besttime' && (
              <div className="space-y-6 animate-fade-in">
                <div className="p-4 rounded-2xl border border-primary/20 bg-primary/5 text-xs leading-relaxed font-semibold">
                  <Sparkles className="h-4.5 w-4.5 text-primary inline mr-1 animate-pulse" />
                  <span><b>AI Recommendation Engine:</b> {data.bestTimeToVisit}</span>
                </div>

                <div className="border border-border rounded-2xl bg-card overflow-x-auto no-scrollbar shadow-sm">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="bg-secondary/40 border-b border-border/80 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                        <th className="py-3.5 px-4">Month</th>
                        <th className="py-3.5 px-4 text-center">Score</th>
                        <th className="py-3.5 px-4 text-center">Temp (°C)</th>
                        <th className="py-3.5 px-4 text-center">Rainfall</th>
                        <th className="py-3.5 px-4 text-center">Crowds</th>
                        <th className="py-3.5 px-4 text-center">Hotel $</th>
                        <th className="py-3.5 px-4 text-center">Flight $</th>
                        <th className="py-3.5 px-4 text-center">Daylight</th>
                        <th className="py-3.5 px-4">AI Explanation</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.monthlyData?.map((m: any) => {
                        const isRecommended = m.weatherScore >= 88;
                        return (
                          <tr key={m.monthName} className={`border-b border-border/40 text-xs font-medium hover:bg-secondary/15 transition-colors ${
                            isRecommended ? 'bg-primary/5' : ''
                          }`}>
                            <td className="py-3 px-4 font-bold flex items-center gap-1.5 text-foreground">
                              <span>{m.monthName}</span>
                              {isRecommended && <Sparkles className="h-3 w-3 text-primary animate-pulse" />}
                            </td>
                            <td className="py-3 px-4 text-center font-bold text-primary">{m.weatherScore}%</td>
                            <td className="py-3 px-4 text-center text-foreground">{m.temp}°C</td>
                            <td className="py-3 px-4 text-center text-muted-foreground">{m.rainfall}mm</td>
                            <td className="py-3 px-4 text-center text-foreground">{m.crowdLevel}/10</td>
                            <td className="py-3 px-4 text-center text-foreground">{m.hotelPriceFactor > 1.2 ? '📈 High' : m.hotelPriceFactor < 0.9 ? '📉 Low' : '↔ Avg'}</td>
                            <td className="py-3 px-4 text-center text-foreground">{m.flightPriceFactor > 1.2 ? '📈 High' : m.flightPriceFactor < 0.9 ? '📉 Low' : '↔ Avg'}</td>
                            <td className="py-3 px-4 text-center text-foreground">{m.daylightHours}h</td>
                            <td className="py-3 px-4 text-muted-foreground text-[10px] leading-relaxed max-w-[200px] truncate hover:text-clip hover:whitespace-normal">{m.explanation || 'Recommended month.'}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* HIDDEN GEMS TAB (V2 Sights) */}
            {activeTab === 'gems' && (
              <div className="space-y-6 animate-fade-in">
                <div className="p-4 rounded-2xl border border-border bg-card/60">
                  <h3 className="text-sm font-bold text-foreground mb-1">Exclusive Hidden Sights & Viewpoints</h3>
                  <p className="text-[10px] text-muted-foreground">Handpicked local secrets, drives, and quiet beaches tourists usually miss.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {data.hiddenGems?.map((gem: any, idx: number) => (
                    <div key={idx} className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden flex flex-col justify-between hover:border-primary/10 transition-colors">
                      <div className="h-44 relative bg-secondary">
                        <img src={gem.photo} alt={gem.name} className="h-full w-full object-cover" />
                        <span className="absolute top-3 left-3 bg-primary text-primary-foreground text-[8px] font-black uppercase tracking-wider py-0.5 px-2 rounded-full shadow">
                          {gem.category}
                        </span>
                      </div>
                      
                      <div className="p-4 space-y-2">
                        <h4 className="font-extrabold text-sm text-foreground">{gem.name}</h4>
                        <p className="text-xs text-muted-foreground leading-relaxed">{gem.description}</p>
                        <div className="p-3 bg-secondary/30 rounded-xl text-[10px] text-muted-foreground font-semibold flex gap-1.5 items-start">
                          <Sparkles className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                          <span><b>Why it's unique:</b> {gem.whyUnique}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* V3 PHOTOGRAPHY / INSTAGRAM TAB */}
            {activeTab === 'photography' && (
              <div className="space-y-6 animate-fade-in">
                <div className="p-5 border border-border bg-card/60 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h3 className="text-sm font-bold text-foreground flex items-center gap-1">
                      <Camera className="h-4.5 w-4.5 text-primary" />
                      <span>Instagram Worthiness Score</span>
                    </h3>
                    <p className="text-[10px] text-muted-foreground mt-0.5">Calculated based on Places review volumes,Visibility trends, and golden hour timings.</p>
                  </div>
                  <div className="text-3xl font-black text-primary bg-primary/10 border border-primary/20 py-2 px-6 rounded-2xl">
                    {data.photography?.photographyScore || 90}/100
                  </div>
                </div>

                {/* Score breakdown metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                  <div className="p-4 border border-border bg-card rounded-2xl space-y-1">
                    <span className="text-[10px] text-muted-foreground font-bold uppercase block">Golden Hour</span>
                    <span className="text-lg font-black text-foreground">{data.photography?.goldenHourQuality || 92}%</span>
                  </div>
                  <div className="p-4 border border-border bg-card rounded-2xl space-y-1">
                    <span className="text-[10px] text-muted-foreground font-bold uppercase block">Sunrise Visibility</span>
                    <span className="text-lg font-black text-foreground">{data.photography?.sunriseQuality || 88}%</span>
                  </div>
                  <div className="p-4 border border-border bg-card rounded-2xl space-y-1">
                    <span className="text-[10px] text-muted-foreground font-bold uppercase block">Sunset Quality</span>
                    <span className="text-lg font-black text-foreground">{data.photography?.sunsetQuality || 94}%</span>
                  </div>
                  <div className="p-4 border border-border bg-card rounded-2xl space-y-1">
                    <span className="text-[10px] text-muted-foreground font-bold uppercase block">Scenic Diversity</span>
                    <span className="text-lg font-black text-foreground">{data.photography?.scenicDiversity || 85}%</span>
                  </div>
                </div>

                {/* Hotspot details & Simulated Heatmap */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="p-5 border border-border bg-card rounded-2xl space-y-4">
                    <span className="text-[10px] text-muted-foreground font-bold uppercase block">Most Photographed Sights</span>
                    <div className="space-y-3">
                      {data.photography?.mostPhotographedAreas.map((area: string, idx: number) => (
                        <div key={idx} className="flex items-center gap-2 text-xs font-semibold">
                          <span className="h-5 w-5 bg-primary/10 border border-primary/20 text-primary text-[10px] font-bold rounded-lg flex items-center justify-center">
                            {idx + 1}
                          </span>
                          <span className="text-foreground">{area}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-5 border border-border bg-card rounded-2xl space-y-4 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] text-muted-foreground font-bold uppercase block">Photo Coordinates Heatmap</span>
                      <p className="text-[10px] text-muted-foreground leading-relaxed mt-1">High-density areas calculated by geotagged review indices.</p>
                    </div>
                    
                    {/* Simulated visual Heatmap list */}
                    <div className="space-y-2 pt-2">
                      {data.photography?.photoHeatmap.map((p: any) => (
                        <div key={p.name} className="flex items-center justify-between text-[10px] font-semibold text-foreground">
                          <span>{p.name}</span>
                          <div className="flex items-center gap-2">
                            <div className="w-24 bg-secondary h-2 rounded-full overflow-hidden">
                              <div className="bg-primary h-full" style={{ width: `${p.intensity}%` }} />
                            </div>
                            <span>{p.intensity}% density</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TRAVEL GUIDE TAB */}
            {activeTab === 'info' && (
              <div className="space-y-6 animate-fade-in grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-3 col-span-2">
                  <h4 className="font-extrabold text-sm text-foreground flex items-center gap-1.5 border-b border-border/60 pb-2">
                    🎒 Custom Packing Checklist
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {data.packingList?.map((item: string, idx: number) => (
                      <label key={idx} className="flex items-center gap-2.5 p-1 hover:bg-secondary/40 rounded-lg cursor-pointer transition-colors">
                        <input type="checkbox" className="rounded text-primary border-border" />
                        <span className="text-muted-foreground">{item}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2">
                  <h4 className="font-extrabold text-sm text-foreground flex items-center gap-1.5 border-b border-border/60 pb-2">
                    ☀️ Weather & Climate
                  </h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">{data.weather}</p>
                </div>

                <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-3">
                  <h4 className="font-extrabold text-sm text-foreground flex items-center gap-1.5 border-b border-border/60 pb-2">
                    🏺 Local Customs & Etiquette
                  </h4>
                  <ul className="list-disc pl-4 space-y-2 text-xs text-muted-foreground">
                    {data.localCustoms?.map((c: string, idx: number) => (
                      <li key={idx}>{c}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-3">
                  <h4 className="font-extrabold text-sm text-foreground flex items-center gap-1.5 border-b border-border/60 pb-2 text-rose-500">
                    <ShieldAlert className="h-4.5 w-4.5" />
                    <span>Safety Precautions</span>
                  </h4>
                  <ul className="list-disc pl-4 space-y-2 text-xs text-muted-foreground">
                    {data.safetyTips?.map((s: string, idx: number) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

          </div>

        </div>

        {/* Sidebar Controls Column */}
        <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-24 print:hidden">
          
          {/* V3 AI Budget Optimizer Widget */}
          <div className="p-5 rounded-3xl border border-border bg-card/60 shadow space-y-4">
            <h4 className="font-extrabold text-xs text-foreground uppercase tracking-wider flex items-center gap-1">
              <Sliders className="h-4.5 w-4.5 text-primary" />
              <span>AI Budget Optimizer</span>
            </h4>
            
            <div className="space-y-2.5">
              <div className="flex justify-between text-xs font-semibold text-muted-foreground">
                <span>Saver (Budget)</span>
                <span className="text-primary font-extrabold">Luxury Class</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.5" // 0: budget, 0.5: boutique, 1: luxury
                value={budgetRatio}
                disabled={optimizing}
                onChange={(e) => handleBudgetRebalance(Number(e.target.value))}
                className="w-full accent-primary h-2 bg-secondary rounded-lg cursor-pointer"
              />
              <p className="text-[10px] text-muted-foreground pt-1">
                AI rebalances hotel stars, flights class cabins, and dining activities.
              </p>
            </div>
          </div>

          {/* Interactive Map */}
          <div className="h-[300px] lg:h-[350px]">
            <InteractiveMap
              pins={getMapPins()}
              centerLat={data.baseLat || 48.8566}
              centerLng={data.baseLng || 2.3522}
              zoom={activeTab === 'hotels' ? 12 : 14}
            />
          </div>

        </div>

      </div>

      {/* Share Toast */}
      <AnimatePresence>
        {shareToast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-6 left-6 z-50 bg-black text-white text-xs font-bold py-2.5 px-4 rounded-xl shadow-2xl flex items-center gap-2 border border-border/20"
          >
            <span>Link copied to clipboard!</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Invite Modal */}
      <AnimatePresence>
        {inviteModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-card border border-border p-6 rounded-3xl w-full max-w-sm shadow-2xl space-y-5"
            >
              <div className="text-center space-y-2">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Mail className="h-5 w-5" />
                </div>
                <h3 className="font-extrabold text-sm text-foreground">Invite Trip Collaborators</h3>
                <p className="text-[10px] text-muted-foreground">Add your friends' emails to invite them to this dashboard page.</p>
              </div>

              <form onSubmit={handleInviteFriend} className="space-y-4">
                <input
                  type="email"
                  required
                  value={friendEmail}
                  onChange={(e) => setFriendEmail(e.target.value)}
                  placeholder="e.g. wanderlust@friend.com"
                  className="w-full bg-secondary border border-border rounded-xl py-2 px-3 text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground"
                />
                <div className="flex gap-2 justify-end">
                  <button
                    type="button"
                    onClick={() => setInviteModalOpen(false)}
                    className="py-2 px-4 rounded-xl border border-border text-[10px] font-bold text-muted-foreground hover:bg-secondary cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="py-2 px-4 rounded-xl bg-primary text-primary-foreground text-[10px] font-bold hover:bg-primary-hover shadow-md cursor-pointer"
                  >
                    Send Invite
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
