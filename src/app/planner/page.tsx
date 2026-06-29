'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth, defaultPreferences, calculateTravelPersonality } from '@/hooks/useAuth';
import { aiService } from '@/services/aiService';
import { dbService } from '@/services/dbService';
import { Compass, Sparkles, Send, Loader2, Plane, Hotel, Check, Bookmark, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function PlannerContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, updatePreferences } = useAuth();

  // URL query params extraction
  const destParam = searchParams.get('destination') || '';
  const budgetParam = searchParams.get('budget') ? Number(searchParams.get('budget')) : 0;
  const startParam = searchParams.get('startDate') || '';
  const endParam = searchParams.get('endDate') || '';
  const travelersParam = searchParams.get('travelers') ? Number(searchParams.get('travelers')) : 0;
  const typeParam = searchParams.get('vacationType') || '';

  // App states
  const [isAutoGenerating, setIsAutoGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState(0);
  const [chatInput, setChatInput] = useState('');
  
  // Dialogue state variables
  const [dialogueStep, setDialogueStep] = useState(0); 
  const [chatLog, setChatLog] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    {
      role: 'assistant',
      text: "Hello! I am your Travel Connect Concierge. Tell me about your dream vacation: Where do you want to go? What is your budget?"
    }
  ]);

  const [planningMetadata, setPlanningMetadata] = useState({
    destination: '',
    budget: 3000,
    startDate: '',
    endDate: '',
    travelers: 2,
    vacationType: 'relaxing',
    interests: { ...defaultPreferences.interests },
    hotelStyle: 'boutique' as any,
    luxuryLevel: 3
  });
  
  const [loading, setLoading] = useState(false);
  const [computedPersonality, setComputedPersonality] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  const steps = [
    { title: 'Analyzing destination coordinates & walk scores', icon: Compass },
    { title: 'Scanning optimal airline flight connections', icon: Plane },
    { title: 'Curating boutique & resort hotel packages', icon: Hotel },
    { title: 'Mapping daily sights, coffee shops & sunset walks', icon: Sparkles },
    { title: 'Assembling secret gems lists and travel manuals', icon: Check }
  ];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatLog]);

  // Handle immediate form generation
  useEffect(() => {
    if (destParam && budgetParam && startParam && endParam && travelersParam && typeParam) {
      const initialMeta = {
        destination: destParam,
        budget: budgetParam,
        startDate: startParam,
        endDate: endParam,
        travelers: travelersParam,
        vacationType: typeParam,
        interests: { ...defaultPreferences.interests },
        hotelStyle: 'boutique' as any,
        luxuryLevel: 3
      };
      setPlanningMetadata(initialMeta);
      
      // Calculate matching personality card
      const mockPrefs = {
        ...defaultPreferences,
        budget_range: [budgetParam * 0.7, budgetParam * 1.5] as [number, number],
        luxury_level: budgetParam > 5000 ? 5 : budgetParam < 2000 ? 2 : 3,
        hotel_style: budgetParam > 5000 ? 'luxury' as const : budgetParam < 2000 ? 'budget' as const : 'boutique' as const,
      };
      setComputedPersonality(calculateTravelPersonality(mockPrefs));
      
      runAutoGeneration(initialMeta, calculateTravelPersonality(mockPrefs));
    }
  }, [searchParams]);

  const runAutoGeneration = async (meta: typeof planningMetadata, personalityString: string) => {
    setIsAutoGenerating(true);
    
    const stepInterval = setInterval(() => {
      setGenerationStep(prev => {
        if (prev < steps.length - 1) return prev + 1;
        clearInterval(stepInterval);
        return prev;
      });
    }, 900);

    try {
      // 1. Sync custom preferences back to logged in profiles
      if (user) {
        await updatePreferences({
          budget_range: [meta.budget * 0.7, meta.budget * 1.5],
          preferred_weather: 'warm',
          beach_vs_mountains: meta.vacationType === 'nature' || meta.vacationType === 'adventure' ? 70 : 30,
          luxury_level: meta.luxuryLevel,
          hotel_style: meta.hotelStyle,
          favorite_airlines: user.preferences.favorite_airlines,
          favorite_hotel_chains: user.preferences.favorite_hotel_chains,
          interests: {
            ...user.preferences.interests,
            ...meta.interests,
            hiking: meta.vacationType === 'adventure' || meta.vacationType === 'nature',
            foodie: meta.vacationType === 'foodie'
          }
        });
      }

      // 2. Generate Trip Data
      const itinerary = await aiService.generateTrip({
        destination: meta.destination,
        budget: meta.budget,
        startDate: meta.startDate,
        endDate: meta.endDate,
        travelers: meta.travelers,
        vacationType: meta.vacationType,
        personality: personalityString
      });

      // 3. Save Trip
      const savedTrip = await dbService.saveTrip({
        user_id: user?.id || 'anonymous',
        title: `${meta.destination} Getaway`,
        destination: meta.destination,
        start_date: meta.startDate,
        end_date: meta.endDate,
        budget: meta.budget,
        travelers: meta.travelers,
        vacation_type: meta.vacationType,
        itinerary_data: itinerary,
        is_favorite: false,
        is_saved: true
      });

      // Save key items to travel memory automatically to start "Travel Memory" profiling
      if (itinerary.hotels && itinerary.hotels[0]) {
        await dbService.saveMemoryItem({
          user_id: user?.id || 'anonymous',
          category: 'hotel',
          name: itinerary.hotels[0].name,
          metadata: { city: meta.destination }
        });
      }
      if (itinerary.flights && itinerary.flights[0]) {
        await dbService.saveMemoryItem({
          user_id: user?.id || 'anonymous',
          category: 'airline',
          name: itinerary.flights[0].airline,
          metadata: { price: itinerary.flights[0].price }
        });
      }

      setTimeout(() => {
        clearInterval(stepInterval);
        router.push(`/trip/${savedTrip.id}`);
      }, 1000);

    } catch (err) {
      console.error(err);
      setIsAutoGenerating(false);
      clearInterval(stepInterval);
      setChatLog(prev => [...prev, {
        role: 'assistant',
        text: 'I ran into an issue building that trip profile. Let\'s check parameters and try again.'
      }]);
    }
  };

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || loading) return;

    const userText = chatInput;
    setChatInput('');
    setChatLog(prev => [...prev, { role: 'user', text: userText }]);
    setLoading(true);

    try {
      await processDialogueStep(userText);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Conversational Concierge dialogue loop (asks intelligent follow-ups)
  const processDialogueStep = async (text: string) => {
    await new Promise(r => setTimeout(r, 700));
    const lower = text.toLowerCase();

    if (dialogueStep === 0) {
      // Step 0: User types destination & budget
      const moneyMatch = text.match(/\$?(\d{3,5})/);
      const budget = moneyMatch ? Number(moneyMatch[1]) : 3000;
      
      let destination = 'Maui';
      if (lower.includes('tokyo') || lower.includes('japan')) destination = 'Tokyo';
      else if (lower.includes('paris') || lower.includes('france')) destination = 'Paris';
      else if (lower.includes('rome') || lower.includes('italy')) destination = 'Rome';
      
      setPlanningMetadata(prev => ({
        ...prev,
        destination,
        budget
      }));

      setChatLog(prev => [...prev, {
        role: 'assistant',
        text: `Got it! Mapping **${destination}** under a budget of **$${budget}**. \n\nLet's refine your travel preferences. Do you prefer a relaxing resort experience, a bustling city foodie walk, or active nature hiking?`
      }]);
      setDialogueStep(1);

    } else if (dialogueStep === 1) {
      // Step 1: User chooses activity style
      let vibe = 'relaxing';
      const interests = { ...planningMetadata.interests };
      
      if (lower.includes('food') || lower.includes('eat') || lower.includes('drink')) {
        vibe = 'foodie';
        interests.foodie = true;
      } else if (lower.includes('hike') || lower.includes('nature') || lower.includes('climb')) {
        vibe = 'adventure';
        interests.hiking = true;
      } else {
        vibe = 'relaxing';
        interests.coffee = true;
      }

      setPlanningMetadata(prev => ({
        ...prev,
        vacationType: vibe,
        interests
      }));

      setChatLog(prev => [...prev, {
        role: 'assistant',
        text: `Understood! You lean towards **${vibe}** activities. \n\nNext, what style of hotel matches you: do you prefer boutique design retreats, luxury five-star suites, or budget-friendly co-working hostels?`
      }]);
      setDialogueStep(2);

    } else if (dialogueStep === 2) {
      // Step 2: User chooses hotel style
      let style = 'boutique';
      let lux = 3;
      if (lower.includes('luxury') || lower.includes('five-star') || lower.includes('gold')) {
        style = 'luxury';
        lux = 5;
      } else if (lower.includes('hostel') || lower.includes('budget') || lower.includes('cheap')) {
        style = 'hostel';
        lux = 1;
      }

      const updatedMeta = {
        ...planningMetadata,
        hotelStyle: style as any,
        luxuryLevel: lux
      };
      
      setPlanningMetadata(updatedMeta);

      // Auto-assign mock dates for generation
      const today = new Date();
      const start = new Date(today.setDate(today.getDate() + 14)).toISOString().split('T')[0];
      const end = new Date(today.setDate(today.getDate() + 7)).toISOString().split('T')[0];
      updatedMeta.startDate = start;
      updatedMeta.endDate = end;

      // Calculate Vacation Personality card
      const mockPrefs = {
        ...defaultPreferences,
        budget_range: [updatedMeta.budget * 0.7, updatedMeta.budget * 1.5] as [number, number],
        luxury_level: lux,
        hotel_style: style as any,
        interests: {
          ...defaultPreferences.interests,
          ...updatedMeta.interests
        }
      };
      const personality = calculateTravelPersonality(mockPrefs);
      setComputedPersonality(personality);

      setChatLog(prev => [...prev, {
        role: 'assistant',
        text: `Excellent. Based on our conversation, I've calculated your Travel Profile. \n\n**Vacation Personality**: 🌟 **${personality}** \n\nAll specifications locked. Initializing V2 Itinerary Builder for a 7-day trip starting **${start}**!`
      }]);

      setTimeout(() => {
        runAutoGeneration(updatedMeta, personality);
      }, 2500);
      setDialogueStep(3);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-64px)] flex flex-col items-center justify-center p-4">
      {/* Lights */}
      <div className="absolute top-10 left-10 h-96 w-96 rounded-full bg-primary/10 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 h-96 w-96 rounded-full bg-indigo-500/10 blur-[100px] pointer-events-none" />

      {isAutoGenerating ? (
        /* Visual Loader Card */
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-lg p-8 rounded-3xl border border-border bg-card shadow-2xl glass space-y-6 text-center"
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Compass className="h-8 w-8 animate-spin-slow" />
          </div>
          
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-foreground">Assembling Vacation dossier</h2>
            <p className="text-xs text-muted-foreground">Tailored for: <span className="text-primary font-bold">{computedPersonality}</span></p>
          </div>

          <div className="space-y-4 text-left border-t border-border/50 pt-5">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              const isDone = generationStep > idx;
              const isActive = generationStep === idx;
              
              return (
                <div
                  key={idx}
                  className={`flex items-center gap-3.5 text-xs transition-opacity duration-300 ${
                    isDone || isActive ? 'opacity-100' : 'opacity-30'
                  }`}
                >
                  <div className={`h-6 w-6 rounded-full flex items-center justify-center border ${
                    isDone 
                      ? 'bg-primary border-primary text-primary-foreground' 
                      : isActive 
                        ? 'border-primary text-primary animate-pulse' 
                        : 'border-border text-muted-foreground'
                  }`}>
                    {isDone ? <Check className="h-3 w-3 stroke-[3]" /> : <Icon className="h-3 w-3" />}
                  </div>
                  <span className={`font-medium ${isActive ? 'text-foreground font-semibold' : 'text-muted-foreground'}`}>
                    {step.title}
                  </span>
                  {isActive && <Loader2 className="h-3.5 w-3.5 animate-spin ml-auto text-primary" />}
                </div>
              );
            })}
          </div>

          <div className="w-full bg-secondary h-1.5 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: '0%' }}
              animate={{ width: `${((generationStep + 1) / steps.length) * 100}%` }}
              className="h-full bg-primary"
              transition={{ duration: 0.5 }}
            />
          </div>
        </motion.div>
      ) : (
        /* Dialogue Planner Interface */
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-2xl h-[600px] flex flex-col rounded-3xl border border-border bg-card/60 glass shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="flex h-16 items-center justify-between border-b border-border px-5 bg-secondary/30">
            <div className="flex items-center gap-2">
              <Compass className="h-5 w-5 text-primary animate-pulse" />
              <span className="font-bold text-sm text-foreground">AI Travel Concierge V2</span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] bg-primary/10 border border-primary/20 text-primary py-1 px-3 rounded-full font-bold uppercase tracking-wider">
              <Sparkles className="h-3 w-3" />
              <span>Vacation Personality Engaged</span>
            </div>
          </div>

          {/* Message Thread */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4 no-scrollbar">
            {chatLog.map((chat, idx) => (
              <div
                key={idx}
                className={`flex ${chat.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                  chat.role === 'user'
                    ? 'bg-primary text-primary-foreground rounded-tr-none'
                    : 'bg-secondary text-foreground rounded-tl-none border border-border/40'
                }`}>
                  <p className="leading-relaxed whitespace-pre-wrap">{chat.text}</p>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-secondary rounded-2xl rounded-tl-none px-4 py-3 text-sm flex items-center gap-2 text-muted-foreground border border-border/40">
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  <span>Consulting guidebooks...</span>
                </div>
              </div>
            )}
            <div ref={scrollRef} />
          </div>

          {/* Input Form */}
          <form
            onSubmit={handleChatSubmit}
            className="h-16 border-t border-border flex items-center px-4 bg-secondary/20"
          >
            <input
              type="text"
              required
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={
                dialogueStep === 0 
                  ? "e.g. Paris under $4000..." 
                  : dialogueStep === 1 
                    ? "e.g. I prefer relaxing city coffee walks..." 
                    : "e.g. Luxury hotels are my style..."
              }
              className="flex-1 bg-secondary border border-border rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground"
            />
            <button
              type="submit"
              disabled={!chatInput.trim() || loading}
              className="ml-2 flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground hover:bg-primary-hover disabled:opacity-50 disabled:hover:bg-primary transition-all cursor-pointer"
            >
              <Send className="h-4.5 w-4.5" />
            </button>
          </form>
        </motion.div>
      )}
    </div>
  );
}

export default function PlannerPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    }>
      <PlannerContent />
    </Suspense>
  );
}
