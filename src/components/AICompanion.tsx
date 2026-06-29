'use client';

import React, { useState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { MessageSquare, X, Send, Compass, Sparkles, Loader2, RefreshCw } from 'lucide-react';
import { dbService } from '@/services/dbService';
import { aiService } from '@/services/aiService';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export default function AICompanion() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: "Hi! I'm your Travel Connect Concierge. Ask me anything, or type a modification like 'make this cheaper' if you're reviewing a trip!",
      timestamp: new Date()
    }
  ]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Extract active trip ID if on the trip details page
  const tripIdMatch = pathname.match(/^\/trip\/([^/]+)/);
  const activeTripId = tripIdMatch ? tripIdMatch[1] : null;

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || loading) return;

    const userText = message;
    setMessage('');
    
    // Add user message to thread
    const userMsg: ChatMessage = { role: 'user', content: userText, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      if (activeTripId) {
        // We are editing an active trip!
        const trip = await dbService.getTrip(activeTripId);
        if (trip) {
          // Perform modification
          const { updatedTripData, systemMessage } = await aiService.updateTripWithChat(trip, userText);
          
          // Save updated itinerary
          await dbService.saveTrip({
            ...trip,
            itinerary_data: updatedTripData
          });

          // Add AI explanation response
          setMessages(prev => [...prev, {
            role: 'assistant',
            content: systemMessage + " I have refreshed the itinerary board automatically.",
            timestamp: new Date()
          }]);

          // Dispatch event to notify the trip detail page to reload data
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('trip-updated', { detail: { tripId: activeTripId } }));
          }
          setLoading(false);
          return;
        }
      }

      // General mode chatbot fallback
      const reply = await generateGeneralAIReply(userText);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: reply,
        timestamp: new Date()
      }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "Sorry, I ran into an issue processing your request. Please try again.",
        timestamp: new Date()
      }]);
    } finally {
      setLoading(false);
    }
  };

  const generateGeneralAIReply = async (msg: string): Promise<string> => {
    // Artificial slight delay for typing indicators
    await new Promise(resolve => setTimeout(resolve, 800));
    const lower = msg.toLowerCase();
    
    if (lower.includes('cheap') || lower.includes('budget')) {
      return "To save money on trips, try traveling during the shoulder season (like April-May or Sept-Oct), dining at local markets, and booking flights on Tuesdays. Use our AI Planner to generate itineraries fitting your exact financial ceiling!";
    }
    if (lower.includes('warm') || lower.includes('beach')) {
      return "If you are looking for warm weather, I highly recommend checking out Maui (Hawaii), Costa Rica, or Barcelona. They offer fantastic beaches, warm temperatures, and wonderful oceanside dining. Try searching for these in our AI Planner!";
    }
    if (lower.includes('hiking') || lower.includes('nature') || lower.includes('mountain')) {
      return "Nature lovers adore Banff National Park in Canada, Reykjavik in Iceland, or hiking Mount Takao in Tokyo. If you start a plan, choose the 'Nature' or 'Adventure' vibes to load these instantly!";
    }
    return "I can help you build custom itineraries! Head to the AI Planner, put in your destination, date, and traveler count, and I will generate a fully detailed plan including flights, hotels, activities, and daily itineraries.";
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-2xl hover:bg-primary-hover hover:scale-110 active:scale-95 transition-all cursor-pointer ${
          isOpen ? 'scale-0 opacity-0' : 'scale-100 opacity-100'
        }`}
        aria-label="Open AI Assistant"
      >
        <MessageSquare className="h-6 w-6" />
        <span className="absolute -top-1 -right-1 flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
        </span>
      </button>

      {/* Slide-out Drawer */}
      <div
        className={`fixed inset-y-0 right-0 z-50 w-full sm:w-[440px] bg-card border-l border-border shadow-2xl transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex h-16 items-center justify-between border-b border-border px-4 bg-secondary/50">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-semibold text-sm text-foreground">Travel Companion</h3>
              {activeTripId ? (
                <p className="text-[10px] text-green-500 font-medium flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse"></span>
                  Modifying active itinerary
                </p>
              ) : (
                <p className="text-[10px] text-muted-foreground font-medium">Ready to plan</p>
              )}
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex flex-col h-[calc(100vh-128px)] overflow-y-auto p-4 space-y-4 no-scrollbar">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                  msg.role === 'user'
                    ? 'bg-primary text-primary-foreground rounded-tr-none'
                    : 'bg-secondary text-foreground rounded-tl-none border border-border/40'
                }`}
              >
                <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                <span className={`block text-[9px] mt-1 text-right ${
                  msg.role === 'user' ? 'text-primary-foreground/75' : 'text-muted-foreground'
                }`}>
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-secondary text-muted-foreground rounded-2xl rounded-tl-none px-4 py-3 text-sm flex items-center gap-2 border border-border/40">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                <span>Typing edits...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input area */}
        <form
          onSubmit={handleSend}
          className="h-16 border-t border-border flex items-center px-3 bg-secondary/20"
        >
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={activeTripId ? "e.g., Make this cheaper, add hiking..." : "e.g., Where is warm in December?"}
            disabled={loading}
            className="flex-1 bg-secondary border border-border rounded-full py-2 px-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!message.trim() || loading}
            className="ml-2 flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground hover:bg-primary-hover disabled:opacity-50 disabled:hover:bg-primary transition-all cursor-pointer"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </>
  );
}
