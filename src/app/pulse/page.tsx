'use client';

import React, { useState } from 'react';
import { mockDestinations, DestinationData } from '@/services/mockData';
import { motion } from 'framer-motion';
import { 
  TrendingUp, TrendingDown, Users, CloudSun, Hotel, Plane, Calendar, 
  Camera, Sparkles, Check, Info, RefreshCw, BarChart2, Award
} from 'lucide-react';
import Link from 'next/link';

export default function PulsePage() {
  const [activeCity, setActiveCity] = useState<'paris' | 'tokyo' | 'maui'>('paris');
  const [refreshing, setRefreshing] = useState(false);

  const cityKeys: Array<'paris' | 'tokyo' | 'maui'> = ['paris', 'tokyo', 'maui'];
  const data: DestinationData = mockDestinations[activeCity] || mockDestinations.paris;
  const pulse = data.pulse;

  const handleRefresh = async () => {
    setRefreshing(true);
    await new Promise(r => setTimeout(r, 700));
    setRefreshing(false);
  };

  // Helper to render sparklines over 6 weeks
  const renderTrendSparkline = (values: number[], color: string, maxVal: number) => {
    const width = 200;
    const height = 40;
    const padding = 5;
    
    const points = values.map((val, idx) => {
      const x = padding + (idx / (values.length - 1)) * (width - 2 * padding);
      const y = height - padding - (val / maxVal) * (height - 2 * padding);
      return `${x},${y}`;
    }).join(' ');

    return (
      <svg className="w-full h-10 mt-2" viewBox={`0 0 ${width} ${height}`}>
        <polyline
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
        />
        {/* Render dots for each point */}
        {values.map((val, idx) => {
          const x = padding + (idx / (values.length - 1)) * (width - 2 * padding);
          const y = height - padding - (val / maxVal) * (height - 2 * padding);
          return (
            <circle
              key={idx}
              cx={x}
              cy={y}
              r="3"
              className="fill-white stroke-primary"
              strokeWidth="1.5"
            />
          );
        })}
      </svg>
    );
  };

  return (
    <div className="relative min-h-[calc(100vh-64px)] bg-background text-foreground transition-colors p-6 sm:p-10 select-none">
      {/* Lights background */}
      <div className="absolute top-[10%] left-[-10%] h-[400px] w-[400px] rounded-full bg-primary/10 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-[10%] right-[-10%] h-[400px] w-[400px] rounded-full bg-indigo-500/10 blur-[130px] pointer-events-none" />

      <div className="mx-auto max-w-6xl space-y-8">
        
        {/* Header Title Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border/60 pb-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-2">
              <TrendingUp className="h-7 w-7 text-primary animate-pulse" />
              <span>Destination Pulse</span>
            </h1>
            <p className="text-sm text-muted-foreground">
              Live intelligence feeds showing popularity index, pricing fluctuations, and photography golden hours.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleRefresh}
              className="p-2.5 rounded-xl border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer transition-colors flex items-center gap-1.5 text-xs font-semibold"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin text-primary' : ''}`} />
              <span>{refreshing ? 'Refreshing...' : 'Refresh Feed'}</span>
            </button>
            
            <Link
              href="/planner"
              className="rounded-xl bg-primary text-primary-foreground hover:bg-primary-hover py-2.5 px-5 text-xs font-semibold shadow-md transition-all"
            >
              Plan A Trip
            </Link>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex gap-2 bg-secondary/30 border border-border p-1.5 rounded-2xl w-fit">
          {cityKeys.map(city => (
            <button
              key={city}
              onClick={() => setActiveCity(city)}
              className={`py-2 px-6 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer ${
                activeCity === city
                  ? 'bg-card text-foreground shadow border border-border/50'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {city}
            </button>
          ))}
        </div>

        {/* Live Pulse Panel Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Main Summary Metric Card */}
          <div className="p-6 rounded-3xl border border-border bg-card/60 glass shadow flex flex-col justify-between space-y-6">
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">Live Popularity Index</span>
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-black text-foreground">{pulse.currentPopularity}%</span>
                <span className={`text-xs font-extrabold flex items-center gap-0.5 py-0.5 px-2 rounded-full ${
                  pulse.trendingDirection === 'up' 
                    ? 'bg-emerald-500/10 text-emerald-500' 
                    : 'bg-rose-500/10 text-rose-500'
                }`}>
                  {pulse.trendingDirection === 'up' ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                  <span>{pulse.trendingDirection === 'up' ? '+' : '-'}{pulse.trendingValue}%</span>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-border/60 pt-4 text-xs font-semibold">
              <div className="space-y-1">
                <span className="text-muted-foreground text-[10px] uppercase block font-bold">Estimated Crowds</span>
                <span className="text-foreground flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-primary" />
                  {pulse.estimatedCrowds}
                </span>
              </div>
              <div className="space-y-1">
                <span className="text-muted-foreground text-[10px] uppercase block font-bold">Current Weather</span>
                <span className="text-foreground flex items-center gap-1.5">
                  <CloudSun className="h-4 w-4 text-emerald-500" />
                  {pulse.currentWeather}
                </span>
              </div>
            </div>

            <div className="space-y-1.5 border-t border-border/60 pt-4 text-xs font-semibold">
              <span className="text-muted-foreground text-[10px] uppercase block font-bold">Overall AI Pulse Recommendation</span>
              <p className="text-muted-foreground font-normal leading-relaxed text-xs italic">
                "{pulse.overallAiRec}"
              </p>
            </div>
          </div>

          {/* Current Average Prices & Weekly Events */}
          <div className="p-6 rounded-3xl border border-border bg-card/60 glass shadow space-y-6">
            <div className="space-y-4">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">Live Price Index</span>
              
              <div className="space-y-3.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <Hotel className="h-4 w-4 text-indigo-500" />
                    <span className="font-bold text-foreground">Average Room Rate</span>
                  </div>
                  <span className="font-black text-foreground">${pulse.currentHotelAvg}/night</span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <Plane className="h-4 w-4 text-sky-500" />
                    <span className="font-bold text-foreground">Average Airfare (Avg)</span>
                  </div>
                  <span className="font-black text-foreground">${pulse.currentFlightAvg}</span>
                </div>
              </div>
            </div>

            <div className="border-t border-border/60 pt-4 space-y-3">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">Local Events This Week</span>
              <div className="space-y-2">
                {pulse.eventsThisWeek.map((ev: string) => (
                  <div key={ev} className="flex items-center gap-2 text-xs font-medium bg-secondary/40 p-2 rounded-xl border border-border/30">
                    <Calendar className="h-4 w-4 text-primary" />
                    <span className="text-foreground">{ev}</span>
                  </div>
                ))}
                {pulse.eventsThisWeek.length === 0 && (
                  <p className="text-[10px] text-muted-foreground">No major public events scheduled this week.</p>
                )}
              </div>
            </div>
          </div>

          {/* Golden Hour / Photography Score */}
          <div className="p-6 rounded-3xl border border-border bg-card/60 glass shadow flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">Photography Visibility</span>
              <div className="flex items-center justify-between">
                <h4 className="font-extrabold text-sm text-foreground flex items-center gap-1.5">
                  <Camera className="h-4.5 w-4.5 text-primary" />
                  <span>Instagram Photo Score</span>
                </h4>
                <span className="text-sm font-black text-primary">{data.photography.photographyScore}/100</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed pt-1">{pulse.bestPhotoConditions}</p>
            </div>

            <div className="border-t border-border/60 pt-3 space-y-2 text-xs font-semibold">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">Scenic Spots Hotspots</span>
              <div className="space-y-1.5">
                {data.photography.mostPhotographedAreas.slice(0, 3).map((area: string) => (
                  <div key={area} className="flex items-center gap-1.5 text-xs text-muted-foreground font-normal">
                    <Check className="h-3.5 w-3.5 text-emerald-500 stroke-[3.5]" />
                    <span>{area}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>

        {/* Time Series Trend Graphs (V3) */}
        <div className="p-6 rounded-3xl border border-border bg-card shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-border/50 pb-4">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5 uppercase tracking-wider">
              <BarChart2 className="h-4.5 w-4.5 text-primary" />
              <span>Historical Trend charts (Past 6 Weeks)</span>
            </h3>
            <span className="text-[10px] text-muted-foreground flex items-center gap-1 font-semibold bg-secondary py-1 px-3 rounded-lg border border-border/40">
              <Info className="h-3.5 w-3.5" />
              <span>Real-time fluctuations mapped</span>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {/* Crowd Trends */}
            <div className="space-y-1 text-center p-3 rounded-2xl bg-secondary/15 border border-border/30">
              <span className="text-[10px] font-bold text-muted-foreground uppercase block">Crowd Density Curve</span>
              <span className="text-xs font-extrabold text-foreground">{pulse.weeklyTrendHistory.crowds[5]}% peak</span>
              {renderTrendSparkline(pulse.weeklyTrendHistory.crowds, '#6366f1', 100)}
              <div className="flex justify-between text-[8px] text-muted-foreground font-bold px-1 pt-1">
                <span>{pulse.weeklyTrendHistory.weeks[0]}</span>
                <span>{pulse.weeklyTrendHistory.weeks[5]}</span>
              </div>
            </div>

            {/* Hotel Prices Trends */}
            <div className="space-y-1 text-center p-3 rounded-2xl bg-secondary/15 border border-border/30">
              <span className="text-[10px] font-bold text-muted-foreground uppercase block">Hotel Price Trend (USD)</span>
              <span className="text-xs font-extrabold text-foreground">${pulse.weeklyTrendHistory.hotelPrices[5]}/night avg</span>
              {renderTrendSparkline(pulse.weeklyTrendHistory.hotelPrices, '#a855f7', 800)}
              <div className="flex justify-between text-[8px] text-muted-foreground font-bold px-1 pt-1">
                <span>{pulse.weeklyTrendHistory.weeks[0]}</span>
                <span>{pulse.weeklyTrendHistory.weeks[5]}</span>
              </div>
            </div>

            {/* Flight Prices Trends */}
            <div className="space-y-1 text-center p-3 rounded-2xl bg-secondary/15 border border-border/30">
              <span className="text-[10px] font-bold text-muted-foreground uppercase block">Flight Price Trend (USD)</span>
              <span className="text-xs font-extrabold text-foreground">${pulse.weeklyTrendHistory.flightPrices[5]} avg</span>
              {renderTrendSparkline(pulse.weeklyTrendHistory.flightPrices, '#3b82f6', 1500)}
              <div className="flex justify-between text-[8px] text-muted-foreground font-bold px-1 pt-1">
                <span>{pulse.weeklyTrendHistory.weeks[0]}</span>
                <span>{pulse.weeklyTrendHistory.weeks[5]}</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
