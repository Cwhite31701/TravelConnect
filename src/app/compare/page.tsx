'use client';

import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { mockDestinations, DestinationData } from '@/services/mockData';
import { motion } from 'framer-motion';
import { ArrowLeft, Compass, Sparkles, Check, ThumbsUp, Star, Plane, ShieldAlert, Landmark, DollarSign } from 'lucide-react';
import Link from 'next/link';

export default function ComparePage() {
  const { user } = useAuth();
  
  // Selection states
  const [dest1, setDest1] = useState('paris');
  const [dest2, setDest2] = useState('tokyo');
  const [dest3, setDest3] = useState('maui');

  const d1 = mockDestinations[dest1] || mockDestinations.paris;
  const d2 = mockDestinations[dest2] || mockDestinations.tokyo;
  const d3 = mockDestinations[dest3] || mockDestinations.maui;

  const destinationOptions = Object.keys(mockDestinations).map(key => ({
    id: key,
    name: mockDestinations[key].city
  }));

  // V3 AI Winner Calculation with Explainability
  const calculateAIWinner = (): { winnerName: string; score: number; reasoning: string } => {
    const personality = user?.travel_personality || 'Hidden Gem Hunter';
    
    // Weighted scoring based on Travel Personality
    const scoreCity = (cityData: DestinationData) => {
      const intel = cityData.intelligence;
      if (personality === 'Luxury Beach Traveler') {
        return (intel.beach * 0.4) + (intel.romantic * 0.3) + (intel.photography * 0.3);
      }
      if (personality === 'Adventure Explorer') {
        return (intel.adventure * 0.4) + (intel.nature * 0.3) + (intel.safety * 0.3);
      }
      if (personality === 'Food & Wine Enthusiast') {
        return (intel.food * 0.5) + (intel.localExperience * 0.3) + (intel.nightlife * 0.2);
      }
      if (personality === 'Relaxation Expert') {
        return (intel.beach * 0.5) + (intel.weather * 0.3) + (intel.safety * 0.2);
      }
      // Default / Hidden Gem Hunter
      return (intel.localExperience * 0.4) + (intel.photography * 0.3) + (intel.walkability * 0.3);
    };

    const s1 = scoreCity(d1);
    const s2 = scoreCity(d2);
    const s3 = scoreCity(d3);

    let winner = d1;
    let winningScore = s1;
    
    if (s2 > winningScore) {
      winner = d2;
      winningScore = s2;
    }
    if (s3 > winningScore) {
      winner = d3;
      winningScore = s3;
    }

    const roundedScore = Math.round(winningScore);

    // AI Explainability reasoning details
    let reasoning = "";
    if (winner.city === 'Maui') {
      reasoning = `Maui wins with a score of ${roundedScore}/100. Since your Travel Personality leans towards relaxation and sun-seeking, Maui outclasses Tokyo and Paris with a Beach rating of 99/100, warm ocean temps of 26°C, and five-star resort packages like the Four Seasons Wailea.`;
    } else if (winner.city === 'Tokyo') {
      reasoning = `Tokyo is the overall winner at ${roundedScore}/100. It matches your profile because of an exceptional Food index (99/100), extremely high safety index (99/100), and a dynamic blend of high-tech and traditional shrines that align with your interests.`;
    } else {
      reasoning = `Paris takes the crown with a score of ${roundedScore}/100. It wins because its Food rating (98/100), walkability (96/100), and romantic photographic viewpoints (99/100) match your interests in historical walking tours and cafe culture.`;
    }

    return {
      winnerName: winner.city,
      score: roundedScore,
      reasoning
    };
  };

  const aiWinner = calculateAIWinner();

  const renderComparisonRow = (label: string, val1: any, val2: any, val3: any, isProgress = false) => {
    const renderCellVal = (val: any) => {
      if (isProgress && typeof val === 'number') {
        return (
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-bold">
              <span>{val}/100</span>
            </div>
            <div className="w-full bg-secondary h-1.5 rounded-full overflow-hidden">
              <div className="bg-primary h-full" style={{ width: `${val}%` }} />
            </div>
          </div>
        );
      }
      return <span className="font-semibold text-xs text-foreground">{val}</span>;
    };

    return (
      <tr className="border-b border-border/40 hover:bg-secondary/10 transition-colors">
        <td className="py-3.5 px-4 text-xs font-semibold text-muted-foreground w-1/4">{label}</td>
        <td className="py-3.5 px-4 text-center">{renderCellVal(val1)}</td>
        <td className="py-3.5 px-4 text-center">{renderCellVal(val2)}</td>
        <td className="py-3.5 px-4 text-center">{renderCellVal(val3)}</td>
      </tr>
    );
  };

  return (
    <div className="relative min-h-[calc(100vh-64px)] bg-background text-foreground transition-colors p-6 sm:p-10 select-none">
      {/* Lights */}
      <div className="absolute top-[5%] right-[-10%] h-[500px] w-[500px] rounded-full bg-primary/10 blur-[130px] pointer-events-none" />

      <div className="mx-auto max-w-6xl space-y-8">
        
        {/* Header navigation bar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="space-y-1">
            <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-xs text-primary font-semibold hover:underline">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Dashboard</span>
            </Link>
            <h1 className="text-3xl font-extrabold tracking-tight mt-1 flex items-center gap-2">
              <Compass className="h-7 w-7 text-primary animate-pulse" />
              <span>AI Trip Comparison Centre</span>
            </h1>
          </div>

          <div className="text-xs bg-secondary border border-border p-2.5 rounded-xl flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <span>Profile: <b>{user?.travel_personality || 'Hidden Gem Hunter'}</b></span>
          </div>
        </div>

        {/* Dynamic Selection Drops */}
        <div className="grid grid-cols-3 gap-4 bg-card/40 border border-border/80 p-4 rounded-2xl glass">
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Vacation A</label>
            <select
              value={dest1}
              onChange={(e) => setDest1(e.target.value)}
              className="w-full bg-secondary border border-border rounded-xl py-2 px-3 text-xs font-semibold text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {destinationOptions.map(o => (
                <option key={o.id} value={o.id}>{o.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Vacation B</label>
            <select
              value={dest2}
              onChange={(e) => setDest2(e.target.value)}
              className="w-full bg-secondary border border-border rounded-xl py-2 px-3 text-xs font-semibold text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {destinationOptions.map(o => (
                <option key={o.id} value={o.id}>{o.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Vacation C</label>
            <select
              value={dest3}
              onChange={(e) => setDest3(e.target.value)}
              className="w-full bg-secondary border border-border rounded-xl py-2 px-3 text-xs font-semibold text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {destinationOptions.map(o => (
                <option key={o.id} value={o.id}>{o.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* V3 AI Winner Card (AI Explainability) */}
        <div className="p-6 rounded-3xl border border-primary/20 bg-primary/5 flex items-start gap-4 shadow-sm">
          <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center flex-shrink-0 border border-primary/20">
            <ThumbsUp className="h-6 w-6" />
          </div>
          <div className="space-y-2">
            <h3 className="font-black text-sm text-foreground flex items-center gap-2">
              <span>Overall AI Recommendation:</span>
              <span className="text-primary font-black bg-primary/10 py-0.5 px-2.5 rounded-full border border-primary/20">
                {aiWinner.winnerName} ({aiWinner.score} pts)
              </span>
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed italic">
              "{aiWinner.reasoning}"
            </p>
          </div>
        </div>

        {/* Detailed Comparison Table */}
        <div className="border border-border bg-card rounded-2xl overflow-hidden shadow-sm">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-secondary/40 border-b border-border/80">
                <th className="py-4 px-4 text-left text-[10px] font-bold uppercase tracking-wider text-muted-foreground w-1/4">Trip Parameter</th>
                <th className="py-4 px-4 text-center text-xs font-bold text-foreground">{d1.city}</th>
                <th className="py-4 px-4 text-center text-xs font-bold text-foreground">{d2.city}</th>
                <th className="py-4 px-4 text-center text-xs font-bold text-foreground">{d3.city}</th>
              </tr>
            </thead>
            <tbody>
              {/* Overall proprietary score */}
              {renderComparisonRow('Travel Connect Score', d1.travelConnectScore.overall, d2.travelConnectScore.overall, d3.travelConnectScore.overall, true)}
              
              {/* Dynamic core V3 factors */}
              {renderComparisonRow('Weather Rating', d1.travelConnectScore.weather, d2.travelConnectScore.weather, d3.travelConnectScore.weather, true)}
              {renderComparisonRow('Photography Index', d1.travelConnectScore.photography, d2.travelConnectScore.photography, d3.travelConnectScore.photography, true)}
              {renderComparisonRow('Food Score', d1.travelConnectScore.food, d2.travelConnectScore.food, d3.travelConnectScore.food, true)}
              {renderComparisonRow('Safety Rating', d1.travelConnectScore.safety, d2.travelConnectScore.safety, d3.travelConnectScore.safety, true)}
              {renderComparisonRow('Nightlife Score', d1.travelConnectScore.nightlife, d2.travelConnectScore.nightlife, d3.travelConnectScore.nightlife, true)}
              {renderComparisonRow('Walkability', d1.travelConnectScore.walkability, d2.travelConnectScore.walkability, d3.travelConnectScore.walkability, true)}
              {renderComparisonRow('Relaxation level', d1.travelConnectScore.relaxation, d2.travelConnectScore.relaxation, d3.travelConnectScore.relaxation, true)}
              {renderComparisonRow('Adventure Index', d1.travelConnectScore.adventure, d2.travelConnectScore.adventure, d3.travelConnectScore.adventure, true)}
              {renderComparisonRow('Family Suitability', d1.travelConnectScore.family, d2.travelConnectScore.family, d3.travelConnectScore.family, true)}
              {renderComparisonRow('Romance Index', d1.travelConnectScore.romance, d2.travelConnectScore.romance, d3.travelConnectScore.romance, true)}
              {renderComparisonRow('Budget Affordability', d1.travelConnectScore.budget, d2.travelConnectScore.budget, d3.travelConnectScore.budget, true)}

              {/* String metrics */}
              {renderComparisonRow('Avg Flight Cost', `$${d1.flights[0].price} USD`, `$${d2.flights[0].price} USD`, `$${d3.flights[0].price} USD`, false)}
              {renderComparisonRow('Avg Hotel Price', `$${d1.hotels[0].price}/night`, `$${d2.hotels[0].price}/night`, `$${d3.hotels[0].price}/night`, false)}
              {renderComparisonRow('Flight Time (Typical)', d1.flights[0].duration, d2.flights[0].duration, d3.flights[0].duration, false)}
              {renderComparisonRow('Hotel Tiers Matches', `${d1.hotels.length} verified options`, `${d2.hotels.length} verified options`, `${d3.hotels.length} verified options`, false)}
              {renderComparisonRow('Events Available', `${d1.events.length} listed`, `${d2.events.length} listed`, `${d3.events.length} listed`, false)}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}
