'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Search, Calendar, Users, DollarSign, Sparkles, Compass, Shield, Heart } from 'lucide-react';

const VACATION_TYPES = [
  { id: 'relaxing', label: 'Relaxing', emoji: '🌴', desc: 'Beaches, spas & slow living' },
  { id: 'adventure', label: 'Adventure', emoji: '⛰️', desc: 'Hiking, climbing & thrill' },
  { id: 'local', label: 'Local Experience', emoji: '🏺', desc: 'Artisans, markets & folklore' },
  { id: 'luxury', label: 'Luxury', emoji: '✨', desc: 'Five-star suites & gourmet dining' },
  { id: 'family', label: 'Family', emoji: '👨‍👩‍👧‍👦', desc: 'Kid-friendly sights & parks' },
  { id: 'romantic', label: 'Romantic', emoji: '💖', desc: 'Couples sunsets & candle dinners' },
  { id: 'foodie', label: 'Foodie', emoji: '🍜', desc: 'Street bites & chef masterclasses' },
  { id: 'nightlife', label: 'Nightlife', emoji: '💃', desc: 'Cellar jazz & dancing spots' },
  { id: 'nature', label: 'Nature', emoji: '🌲', desc: 'National parks & forest trails' },
  { id: 'solo', label: 'Solo Traveler', emoji: '🎒', desc: 'Hostels, co-working & self-discovery' },
];

const SUGGESTED_DESTINATIONS = [
  { city: 'Paris', country: 'France', image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400&auto=format&fit=crop&q=80', description: 'Romance and light in Paris.' },
  { city: 'Tokyo', country: 'Japan', image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=400&auto=format&fit=crop&q=80', description: 'Tech meets shrine in Tokyo.' },
  { city: 'Maui', country: 'Hawaii', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&auto=format&fit=crop&q=80', description: 'Tropical volcanic beaches.' }
];

export default function Home() {
  const router = useRouter();
  const [destination, setDestination] = useState('');
  const [budget, setBudget] = useState(3000);
  
  // Set default dates to next week
  const getFutureDate = (daysAhead: number) => {
    const d = new Date();
    d.setDate(d.getDate() + daysAhead);
    return d.toISOString().split('T')[0];
  };
  
  const [startDate, setStartDate] = useState(getFutureDate(7));
  const [endDate, setEndDate] = useState(getFutureDate(14));
  const [travelers, setTravelers] = useState(2);
  const [selectedType, setSelectedType] = useState('relaxing');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination.trim()) return;

    // Route to AI planner with inputs as query parameters
    const query = new URLSearchParams({
      destination,
      budget: budget.toString(),
      startDate,
      endDate,
      travelers: travelers.toString(),
      vacationType: selectedType
    }).toString();

    router.push(`/planner?${query}`);
  };

  const handleSuggestedClick = (city: string) => {
    setDestination(city);
  };

  return (
    <div className="relative min-h-screen overflow-hidden flex flex-col bg-background text-foreground transition-colors pb-12">
      {/* Background Gradients */}
      <div className="absolute top-[-10%] left-[-20%] h-[600px] w-[600px] rounded-full bg-primary/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-25%] h-[600px] w-[600px] rounded-full bg-indigo-500/10 blur-[150px] pointer-events-none" />

      {/* Main Container */}
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 sm:pt-16 flex-grow flex flex-col justify-center">
        
        {/* Header Hero Section */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-10 sm:mb-12">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/25 bg-primary/5 text-primary text-xs font-semibold tracking-wide"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>AI-Powered Travel Agent v2.0</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-6xl font-extrabold tracking-tight text-foreground"
          >
            Where do you want to go?
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-base sm:text-xl text-muted-foreground"
          >
            Tell us your destination, budget, and travel style. We'll build your perfect vacation.
          </motion.p>
        </div>

        {/* Input Form Wrapper */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="w-full max-w-4xl mx-auto p-6 sm:p-8 rounded-3xl border border-border bg-card/60 shadow-2xl glass mb-14"
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Primary search row */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              {/* Destination Search */}
              <div className="md:col-span-6 space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Destination</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="e.g. Paris, Tokyo, Maui..."
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-border bg-secondary/40 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground"
                  />
                  <Search className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-muted-foreground" />
                </div>
              </div>

              {/* Date Pickers */}
              <div className="md:col-span-6 grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Depart</label>
                  <div className="relative">
                    <input
                      type="date"
                      required
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full pl-10 pr-3 py-3 rounded-xl border border-border bg-secondary/40 text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground"
                    />
                    <Calendar className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Return</label>
                  <div className="relative">
                    <input
                      type="date"
                      required
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full pl-10 pr-3 py-3 rounded-xl border border-border bg-secondary/40 text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground"
                    />
                    <Calendar className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
                  </div>
                </div>
              </div>
            </div>

            {/* Custom slider and traveler rows */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              {/* Budget Slider */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Budget Limit (USD)</label>
                  <span className="text-sm font-bold text-primary flex items-center gap-0.5">
                    <DollarSign className="h-3.5 w-3.5" />
                    {budget.toLocaleString()}
                  </span>
                </div>
                <div className="relative pt-1.5">
                  <input
                    type="range"
                    min="500"
                    max="15000"
                    step="250"
                    value={budget}
                    onChange={(e) => setBudget(Number(e.target.value))}
                    className="w-full h-1.5 rounded-lg bg-secondary accent-primary cursor-pointer border border-border"
                  />
                  <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
                    <span>$500</span>
                    <span>$5,000</span>
                    <span>$10,000</span>
                    <span>$15,000+</span>
                  </div>
                </div>
              </div>

              {/* Number of Travelers */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Travelers</label>
                <div className="flex items-center justify-between border border-border bg-secondary/40 rounded-xl py-2.5 px-4">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-foreground">Guests</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={travelers <= 1}
                      onClick={() => setTravelers(t => t - 1)}
                      className="h-8 w-8 rounded-full border border-border hover:bg-secondary flex items-center justify-center font-bold text-foreground cursor-pointer disabled:opacity-40"
                    >
                      -
                    </button>
                    <span className="font-bold text-sm text-foreground w-4 text-center">{travelers}</span>
                    <button
                      type="button"
                      onClick={() => setTravelers(t => t + 1)}
                      className="h-8 w-8 rounded-full border border-border hover:bg-secondary flex items-center justify-center font-bold text-foreground cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Vacation types grid */}
            <div className="space-y-3 pt-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Vacation Type</label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {VACATION_TYPES.map((type) => (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => setSelectedType(type.id)}
                    className={`flex flex-col items-center justify-center text-center p-3 rounded-xl border text-sm transition-all cursor-pointer ${
                      selectedType === type.id
                        ? 'border-primary bg-primary/10 text-primary scale-[1.03] shadow-md shadow-primary/5'
                        : 'border-border bg-secondary/20 text-muted-foreground hover:bg-secondary/40 hover:text-foreground'
                    }`}
                  >
                    <span className="text-xl mb-1">{type.emoji}</span>
                    <span className="font-semibold text-xs">{type.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={!destination.trim()}
                className="w-full rounded-2xl bg-primary text-primary-foreground py-3.5 px-6 font-bold text-base hover:bg-primary-hover shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all duration-300 hover:scale-[1.01] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Compass className="h-5 w-5 animate-spin-slow" />
                <span>Build My Vacation</span>
              </button>
            </div>
          </form>
        </motion.div>

        {/* Beautiful suggested destination shortcuts */}
        <div className="max-w-4xl mx-auto w-full space-y-4 mb-6">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Suggested Escapes</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {SUGGESTED_DESTINATIONS.map((dest, idx) => (
              <motion.div
                key={dest.city}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.4 + idx * 0.1 }}
                onClick={() => handleSuggestedClick(dest.city)}
                className="group relative h-40 rounded-2xl overflow-hidden shadow-md border border-border cursor-pointer hover:shadow-xl hover:scale-[1.02] transition-all"
              >
                <img
                  src={dest.image}
                  alt={dest.city}
                  className="absolute inset-0 h-full w-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                <div className="absolute bottom-4 left-4 text-white">
                  <h4 className="font-bold text-base">{dest.city}</h4>
                  <p className="text-xs text-slate-300">{dest.country}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
