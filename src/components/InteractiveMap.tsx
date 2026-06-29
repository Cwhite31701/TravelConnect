'use client';

import React, { useState, useEffect } from 'react';
import { MapPin, ZoomIn, ZoomOut, Compass, Info, Star, Filter } from 'lucide-react';

interface MapPinData {
  id: string;
  name: string;
  lat: number;
  lng: number;
  type: 'hotel' | 'activity' | 'restaurant' | 'sight' | 'event';
  rating?: number;
  price?: number;
  description?: string;
}

interface InteractiveMapProps {
  pins: MapPinData[];
  centerLat: number;
  centerLng: number;
  zoom?: number;
}

export default function InteractiveMap({ pins, centerLat, centerLng, zoom: initialZoom = 13 }: InteractiveMapProps) {
  const [zoom, setZoom] = useState(initialZoom);
  const [selectedPin, setSelectedPin] = useState<MapPinData | null>(null);
  const [googleMapsLoaded, setGoogleMapsLoaded] = useState(false);

  // V2 Category Filters state
  const [filters, setFilters] = useState({
    hotels: true,
    restaurants: true,
    activities: true,
    events: true
  });

  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (apiKey && typeof window !== 'undefined' && (window as any).google) {
      setGoogleMapsLoaded(true);
    }
  }, []);

  const handleZoomIn = () => setZoom(z => Math.min(z + 1, 18));
  const handleZoomOut = () => setZoom(z => Math.max(z - 1, 8));

  // Filter pins based on V2 checkboxes
  const filteredPins = pins.filter(pin => {
    if (pin.type === 'hotel' && !filters.hotels) return false;
    if (pin.type === 'restaurant' && !filters.restaurants) return false;
    if ((pin.type === 'sight' || pin.type === 'activity') && !filters.activities) return false;
    if (pin.type === 'event' && !filters.events) return false;
    return true;
  });

  if (googleMapsLoaded) {
    return (
      <div className="relative w-full h-full rounded-2xl overflow-hidden border border-border shadow-inner">
        <iframe
          width="100%"
          height="100%"
          style={{ border: 0 }}
          loading="lazy"
          allowFullScreen
          src={`https://www.google.com/maps/embed/v1/search?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&q=${centerLat},${centerLng}&zoom=${zoom}`}
        />
      </div>
    );
  }

  // FALLBACK: A high-fidelity, interactive custom SVG vector board
  const viewWidth = 600;
  const viewHeight = 400;

  const getCoordinatesPosition = (pinLat: number, pinLng: number) => {
    const latDiff = pinLat - centerLat;
    const lngDiff = pinLng - centerLng;
    const zoomMultiplier = 110 * (zoom - 6);

    const x = Math.max(30, Math.min(viewWidth - 30, 300 + lngDiff * zoomMultiplier));
    const y = Math.max(30, Math.min(viewHeight - 30, 200 - latDiff * zoomMultiplier));

    return { x, y };
  };

  const getMarkerColor = (type: MapPinData['type']) => {
    switch (type) {
      case 'hotel': return 'bg-indigo-500 text-white border-indigo-400';
      case 'activity':
      case 'sight': return 'bg-emerald-500 text-white border-emerald-400';
      case 'restaurant': return 'bg-rose-500 text-white border-rose-400';
      case 'event': return 'bg-amber-500 text-white border-amber-400';
    }
  };

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden border border-border bg-[#0b0f19] shadow-lg flex flex-col justify-between">
      
      {/* V2 Top Filter Bar */}
      <div className="bg-card/95 border-b border-border/80 p-2 flex flex-wrap gap-1.5 justify-center items-center z-30">
        <Filter className="h-3 w-3 text-muted-foreground mr-1" />
        <label className="flex items-center gap-1.5 text-[9px] font-bold text-muted-foreground bg-secondary/40 py-1 px-2 rounded-lg cursor-pointer border border-border/40">
          <input
            type="checkbox"
            checked={filters.hotels}
            onChange={(e) => setFilters(prev => ({ ...prev, hotels: e.target.checked }))}
            className="rounded h-2.5 w-2.5 text-indigo-500 border-border"
          />
          <span>Hotels</span>
        </label>
        <label className="flex items-center gap-1.5 text-[9px] font-bold text-muted-foreground bg-secondary/40 py-1 px-2 rounded-lg cursor-pointer border border-border/40">
          <input
            type="checkbox"
            checked={filters.restaurants}
            onChange={(e) => setFilters(prev => ({ ...prev, restaurants: e.target.checked }))}
            className="rounded h-2.5 w-2.5 text-rose-500 border-border"
          />
          <span>Restaurants</span>
        </label>
        <label className="flex items-center gap-1.5 text-[9px] font-bold text-muted-foreground bg-secondary/40 py-1 px-2 rounded-lg cursor-pointer border border-border/40">
          <input
            type="checkbox"
            checked={filters.activities}
            onChange={(e) => setFilters(prev => ({ ...prev, activities: e.target.checked }))}
            className="rounded h-2.5 w-2.5 text-emerald-500 border-border"
          />
          <span>Activities</span>
        </label>
        <label className="flex items-center gap-1.5 text-[9px] font-bold text-muted-foreground bg-secondary/40 py-1 px-2 rounded-lg cursor-pointer border border-border/40">
          <input
            type="checkbox"
            checked={filters.events}
            onChange={(e) => setFilters(prev => ({ ...prev, events: e.target.checked }))}
            className="rounded h-2.5 w-2.5 text-amber-500 border-border"
          />
          <span>Events</span>
        </label>
      </div>

      {/* SVG Canvas Map */}
      <div className="relative flex-1 bg-slate-950 overflow-hidden min-h-[300px]">
        <svg className="absolute inset-0 h-full w-full opacity-10" width="100%" height="100%">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>

        <svg className="absolute inset-0 h-full w-full opacity-5 pointer-events-none" viewBox="0 0 600 400">
          <path d="M50 100 C150 120, 200 80, 300 150 C400 220, 450 180, 550 250" fill="none" stroke="white" strokeWidth="3" />
          <path d="M100 200 C200 250, 300 220, 400 300 C500 380, 520 300, 580 320" fill="none" stroke="white" strokeWidth="1.5" />
        </svg>

        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-20">
          <Compass className="h-28 w-28 text-primary animate-spin-slow" />
        </div>

        {/* Plotting Filtered Pins */}
        {filteredPins.map((pin) => {
          const { x, y } = getCoordinatesPosition(pin.lat, pin.lng);
          const isSelected = selectedPin?.id === pin.id;
          
          return (
            <button
              key={pin.id}
              onClick={() => setSelectedPin(pin)}
              style={{ left: `${x}px`, top: `${y}px` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 group z-20 cursor-pointer"
            >
              <span className={`absolute inset-0 rounded-full scale-150 animate-ping opacity-35 ${
                pin.type === 'hotel' ? 'bg-indigo-400' : pin.type === 'restaurant' ? 'bg-rose-400' : pin.type === 'event' ? 'bg-amber-400' : 'bg-emerald-400'
              }`} />
              
              <div className={`relative flex h-7 w-7 items-center justify-center rounded-full border-2 shadow-lg transition-transform hover:scale-125 ${getMarkerColor(pin.type)} ${
                isSelected ? 'scale-125 ring-2 ring-white z-30' : ''
              }`}>
                <MapPin className="h-3.5 w-3.5" />
              </div>

              <div className="absolute left-1/2 -translate-x-1/2 bottom-8 opacity-0 group-hover:opacity-100 transition-opacity bg-black text-white text-[9px] py-0.5 px-2 rounded-lg font-semibold whitespace-nowrap z-40 pointer-events-none shadow-md">
                {pin.name}
              </div>
            </button>
          );
        })}

        {/* Selected Pin Popup */}
        {selectedPin && (
          <div className="absolute bottom-4 left-4 right-4 bg-card/90 backdrop-blur border border-border p-3 rounded-xl shadow-2xl flex items-start justify-between z-30 animate-slide-up max-w-[320px]">
            <div className="space-y-1">
              <span className={`text-[8px] font-bold uppercase tracking-wider py-0.5 px-2 rounded-full text-white ${
                selectedPin.type === 'hotel' ? 'bg-indigo-500' : selectedPin.type === 'restaurant' ? 'bg-rose-500' : selectedPin.type === 'event' ? 'bg-amber-500' : 'bg-emerald-500'
              }`}>
                {selectedPin.type}
              </span>
              <h4 className="font-bold text-xs text-foreground mt-1 leading-tight">{selectedPin.name}</h4>
              <p className="text-[9px] text-muted-foreground line-clamp-2">{selectedPin.description || 'No description available.'}</p>
              
              <div className="flex items-center gap-3 pt-1 text-[9px]">
                {selectedPin.rating && (
                  <div className="flex items-center gap-0.5 text-amber-500 font-bold">
                    <Star className="h-3 w-3 fill-amber-500" />
                    <span>{selectedPin.rating}</span>
                  </div>
                )}
                {selectedPin.price && (
                  <span className="font-bold text-foreground">${selectedPin.price}/night</span>
                )}
              </div>
            </div>
            
            <button
              onClick={() => setSelectedPin(null)}
              className="p-1 rounded-lg hover:bg-secondary text-muted-foreground transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Control Bar */}
      <div className="bg-card/95 border-t border-border px-4 py-2.5 flex items-center justify-between z-20 text-[9px] text-muted-foreground">
        <span className="flex items-center gap-1 font-medium">
          <Info className="h-3.5 w-3.5 text-primary" />
          <span>Category filters and coordinate pins mapping active</span>
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={handleZoomOut}
            className="p-1 rounded-lg border border-border hover:bg-secondary text-foreground cursor-pointer transition-colors"
          >
            <ZoomOut className="h-3 w-3" />
          </button>
          <span className="font-bold text-foreground w-6 text-center">{zoom}x</span>
          <button
            onClick={handleZoomIn}
            className="p-1 rounded-lg border border-border hover:bg-secondary text-foreground cursor-pointer transition-colors"
          >
            <ZoomIn className="h-3 w-3" />
          </button>
        </div>
      </div>

    </div>
  );
}

function X({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
  );
}
