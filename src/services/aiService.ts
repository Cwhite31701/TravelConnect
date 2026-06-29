import OpenAI from 'openai';
import { mockDestinations, DestinationData, MockFlight, MockHotel, MockActivity, MockEvent, fallbackIntelligence, fallbackMonthlyData, fallbackHiddenGems } from './mockData';
import { apiService } from './apiService';

const apiKey = process.env.OPENAI_API_KEY || '';

const openai = apiKey ? new OpenAI({ apiKey, dangerouslyAllowBrowser: true }) : null;

const isDemo = (): boolean => {
  if (typeof window === 'undefined') return true;
  const val = localStorage.getItem('travel_connect_demo_mode');
  return val === null ? true : val === 'true';
};

export interface GeneratedItinerary {
  summary: string;
  image: string;
  baseLat: number;
  baseLng: number;
  intelligence: any; // walkability, photography, affordability, safety, romantic, adventure...
  monthlyData: any[]; // month climate metrics
  hiddenGems: any[]; // exclusive viewpoint/beach listings
  estimatedBudget: {
    total: number;
    flights: number;
    hotels: number;
    activities: number;
    food: number;
    other: number;
  };
  flights: MockFlight[];
  hotels: MockHotel[];
  activities: MockActivity[];
  events: MockEvent[];
  weather: string;
  bestTimeToVisit: string;
  safetyTips: string[];
  localCustoms: string[];
  moneySavingTips: string[];
  packingList: string[];
  dailyItinerary: Array<{
    day: number;
    date: string;
    title: string;
    items: Array<{
      time: string;
      type: 'breakfast' | 'coffee' | 'morning' | 'lunch' | 'afternoon' | 'dinner' | 'sunset' | 'nightlife' | 'transportation';
      name: string;
      description: string;
      cost: number;
      location: string;
      coordinates: { lat: number; lng: number };
      walkingDistance?: string;
      estimatedTime?: string;
    }>;
  }>;
  
  // V3 specific sections
  pulse: any;
  photography: any;
  travelConnectScore: any;
}

export const aiService = {
  async generateTrip(params: {
    destination: string;
    budget: number;
    startDate: string;
    endDate: string;
    travelers: number;
    vacationType: string;
    additionalNotes?: string;
    personality?: string;
  }): Promise<GeneratedItinerary> {
    const { destination, budget, startDate, endDate, travelers, vacationType, additionalNotes, personality } = params;

    // Check if we have OpenAI configured AND Demo Mode is OFF
    if (openai && !isDemo()) {
      try {
        const prompt = `
          You are an elite travel concierge. Generate a luxury, high-fidelity, custom travel itinerary for a trip to "${destination}".
          Trip specifications:
          - Budget: $${budget} USD (total for the whole trip)
          - Start Date: ${startDate}
          - End Date: ${endDate}
          - Travelers: ${travelers}
          - Vacation Type: ${vacationType}
          - Persona Profile: "${personality || 'None'}"
          - Additional preferences/notes: "${additionalNotes || 'None'}"

          Please return a valid JSON object matching this schema. Do not output anything other than raw JSON.
          Schema:
          {
            "summary": "Detailed narrative matching the travel personality...",
            "image": "https://images.unsplash.com/photo-...",
            "baseLat": 48.8566,
            "baseLng": 2.3522,
            "intelligence": {
              "overallScore": 95, "weather": 90, "crowds": 6, "safety": 92, "walkability": 95, "affordability": 60, "food": 99, "nightlife": 92, "photography": 96, "beach": 40, "nature": 70, "familyFriendly": 85, "romantic": 98, "adventure": 60, "localExperience": 90,
              "uvIndex": 5, "sunsetQuality": 9, "rainProbability": 20, "oceanTemp": 18, "airQualityIndex": 35, "beachConditions": "Gentle waves"
            },
            "monthlyData": [
              { "monthName": "Jan", "weatherScore": 80, "temp": 12, "rainfall": 45, "humidity": 70, "crowdLevel": 3, "hotelPriceFactor": 0.8, "flightPriceFactor": 0.9, "airQuality": "Good", "sunsetQuality": 8, "oceanTemp": 15, "photoConditions": "Ideal", "highlights": ["New Year fireworks"], "daylightHours": 10, "explanation": "..." }
            ],
            "hiddenGems": [
              { "name": "Gem Name", "category": "beach", "description": "...", "whyUnique": "...", "photo": "https://...", "coordinates": { "lat": 48.8, "lng": 2.3 } }
            ],
            "estimatedBudget": { "total": 2450, "flights": 600, "hotels": 1100, "activities": 350, "food": 300, "other": 100 },
            "flights": [ { "airline": "Airline Name", "price": 450, "duration": "8h 15m", "layovers": 0, "departureTime": "14:30", "arrivalTime": "22:45" } ],
            "hotels": [ { "name": "Hotel Name", "photo": "https://...", "price": 180, "rating": 4.5, "amenities": ["Wi-Fi", "Pool"], "distance": "0.5 miles", "coordinates": { "lat": 48.8, "lng": 2.3 }, "category": "boutique" } ],
            "activities": [ { "name": "...", "photo": "...", "rating": 4.8, "cost": 30, "distance": "1.2 miles", "timeNeeded": "2h", "mapsLink": "...", "description": "...", "coordinates": { "lat": 48.8, "lng": 2.3 } } ],
            "events": [ { "name": "...", "category": "Concert", "date": "...", "time": "...", "price": 20, "location": "..." } ],
            "weather": "...",
            "bestTimeToVisit": "...",
            "safetyTips": ["Tip 1"],
            "localCustoms": ["Custom 1"],
            "moneySavingTips": ["Money 1"],
            "packingList": ["Item 1"],
            "dailyItinerary": [
              {
                "day": 1,
                "date": "YYYY-MM-DD",
                "title": "Day Title",
                "items": [
                  {
                    "time": "08:30 AM", "type": "breakfast", "name": "Boulangerie Name", "description": "...", "cost": 15, "location": "...", "coordinates": { "lat": 48.8, "lng": 2.3 }, "walkingDistance": "0.1 miles", "estimatedTime": "45 mins"
                  }
                ]
              }
            ],
            "pulse": {
              "currentPopularity": 90, "trendingDirection": "up", "trendingValue": 5.2, "estimatedCrowds": "Moderate", "currentWeather": "...", "currentHotelAvg": 300, "currentFlightAvg": 600, "eventsThisWeek": [], "bestPhotoConditions": "...", "overallAiRec": "...",
              "weeklyTrendHistory": { "weeks": ["W1", "W2"], "crowds": [50, 60], "hotelPrices": [250, 300], "flightPrices": [550, 600] }
            },
            "photography": {
              "photographyScore": 92, "goldenHourQuality": 90, "sunriseQuality": 88, "sunsetQuality": 92, "scenicDiversity": 85, "mostPhotographedAreas": [], "photoHeatmap": []
            },
            "travelConnectScore": {
              "overall": 90, "weather": 88, "budget": 75, "photography": 92, "food": 95, "adventure": 60, "relaxation": 70, "family": 80, "romance": 90, "safety": 92, "nightlife": 85, "walkability": 95, "recommendation": "..."
            }
          }
        `;

        const response = await openai.chat.completions.create({
          model: 'gpt-4o',
          messages: [{ role: 'user', content: prompt }],
          response_format: { type: 'json_object' }
        });

        const rawJson = response.choices[0].message.content;
        if (rawJson) {
          return JSON.parse(rawJson) as GeneratedItinerary;
        }
      } catch (err) {
        console.error('Error calling OpenAI, falling back to local simulation:', err);
      }
    }

    // Fallback generator
    return this.generateMockItinerary(destination, budget, startDate, endDate, travelers, vacationType, additionalNotes, personality);
  },

  async updateTripWithChat(trip: any, message: string): Promise<{ updatedTripData: GeneratedItinerary; systemMessage: string }> {
    if (openai && !isDemo()) {
      try {
        const prompt = `
          You are an expert travel assistant. The user wants to modify their trip itinerary.
          Current trip itinerary JSON:
          ${JSON.stringify(trip.itinerary_data)}

          User's request: "${message}"

          Instructions:
          1. Modify the itinerary to reflect the user's request.
          2. Return a JSON object with two fields:
             - "updatedTripData": The fully updated itinerary JSON matching the original schema.
             - "systemMessage": A friendly, detailed 1-2 sentence response explaining what changes you made.
        `;

        const response = await openai.chat.completions.create({
          model: 'gpt-4o',
          messages: [{ role: 'user', content: prompt }],
          response_format: { type: 'json_object' }
        });

        const rawJson = response.choices[0].message.content;
        if (rawJson) {
          const parsed = JSON.parse(rawJson);
          return {
            updatedTripData: parsed.updatedTripData,
            systemMessage: parsed.systemMessage
          };
        }
      } catch (err) {
        console.error('Error calling OpenAI for chat update, falling back to mock chat update:', err);
      }
    }

    return this.generateMockChatUpdate(trip.itinerary_data, message);
  },

  /**
   * Regenerates a single itinerary item on a specific day
   */
  async regenerateItineraryItem(params: {
    trip: any;
    day: number;
    itemType: string;
    itemTime: string;
  }): Promise<{ updatedTripData: GeneratedItinerary; replacedItemName: string }> {
    const { trip, day, itemType, itemTime } = params;
    const itinerary = JSON.parse(JSON.stringify(trip.itinerary_data)) as GeneratedItinerary;
    const destination = trip.destination;

    if (openai && !isDemo()) {
      try {
        const prompt = `
          You are an expert travel assistant. Regenerate only one slot in the following trip itinerary.
          Details:
          - Destination: ${destination}
          - Day: ${day}
          - Slot type to replace: ${itemType}
          - Slot time to replace: ${itemTime}
          - Current Trip Itinerary JSON:
          ${JSON.stringify(itinerary)}

          Return a JSON object with two fields:
          - "updatedTripData": The fully updated itinerary JSON where ONLY that specific day's item has been replaced with a new, highly relevant, realistic choice.
          - "replacedItemName": The name of the new item that replaced the old one.
        `;

        const response = await openai.chat.completions.create({
          model: 'gpt-4o',
          messages: [{ role: 'user', content: prompt }],
          response_format: { type: 'json_object' }
        });

        const rawJson = response.choices[0].message.content;
        if (rawJson) {
          const parsed = JSON.parse(rawJson);
          return {
            updatedTripData: parsed.updatedTripData,
            replacedItemName: parsed.replacedItemName
          };
        }
      } catch (err) {
        console.error('Error calling OpenAI for item regeneration, falling back to local simulation:', err);
      }
    }

    // Local Mock regeneration fallback
    const key = destination.toLowerCase().trim();
    let templateData = mockDestinations.paris;
    if (key.includes('tokyo')) templateData = mockDestinations.tokyo;
    else if (key.includes('maui')) templateData = mockDestinations.maui;

    const dayObj = itinerary.dailyItinerary.find(d => d.day === day);
    if (!dayObj) return { updatedTripData: itinerary, replacedItemName: 'Same' };

    const itemIdx = dayObj.items.findIndex(i => i.time === itemTime);
    if (itemIdx === -1) return { updatedTripData: itinerary, replacedItemName: 'Same' };

    let newName = '';
    let newDesc = '';
    let newCost = 0;
    
    if (itemType === 'breakfast') {
      newName = `Boulangerie Local ${day}`;
      newDesc = "Freshly baked artisan croissants, pastries, and house marmalades.";
      newCost = 12;
    } else if (itemType === 'coffee') {
      newName = `Craft Espresso Roasters`;
      newDesc = "Single-origin pour-overs and signature lavender lattes.";
      newCost = 6;
    } else if (itemType === 'lunch') {
      newName = `The Corner Bistro`;
      newDesc = "A bustling neighborhood diner serving seasonal flatbreads and local wines.";
      newCost = 22;
    } else if (itemType === 'dinner') {
      newName = `Trattoria della Casa`;
      newDesc = "Handmade specialties, fresh sea salt fish, and outdoor candlelit tables.";
      newCost = 45;
    } else if (itemType === 'sunset') {
      newName = `Scenic Viewpoint Lookout`;
      newDesc = "Panoramic spot perfect for photography and watching the evening sky turn gold.";
      newCost = 0;
    } else if (itemType === 'nightlife') {
      newName = `Speakeasy Cocktail Vault`;
      newDesc = "Unwind in a cozy cellar bar serving custom botanical mixers and low-key jazz.";
      newCost = 18;
    } else {
      const allActs = [...templateData.activities.tourist, ...templateData.activities.relaxing, ...templateData.activities.gems, ...templateData.activities.adventure];
      const randomAct = allActs[Math.floor(Math.random() * allActs.length)];
      newName = randomAct?.name || "Boutique Art Gallery";
      newDesc = randomAct?.description || "Browse collections of contemporary local visual artists.";
      newCost = randomAct?.cost || 10;
    }

    dayObj.items[itemIdx] = {
      ...dayObj.items[itemIdx],
      name: newName,
      description: newDesc,
      cost: newCost
    };

    return {
      updatedTripData: itinerary,
      replacedItemName: newName
    };
  },

  /**
   * AI Budget Optimizer - V3 Feature
   * Rebalances flight cabins, hotel tiers, dining and activities, and explains the rebalancing choices.
   * luxuryRatio: number from 0 (Budget) to 1 (Luxury)
   */
  async rebalanceItineraryBudget(tripData: GeneratedItinerary, luxuryRatio: number): Promise<{ updatedTripData: GeneratedItinerary; explanation: string }> {
    const updated = JSON.parse(JSON.stringify(tripData)) as GeneratedItinerary;
    
    // Calculate new flight, hotel, food price multipliers
    const flightMultiplier = 0.5 + luxuryRatio * 1.5; // ranges 0.5x to 2x
    const hotelMultiplier = 0.4 + luxuryRatio * 2.1; // ranges 0.4x to 2.5x
    const activityFoodMultiplier = 0.5 + luxuryRatio * 1.5; // ranges 0.5x to 2x

    // Modify flights
    updated.flights.forEach(f => {
      f.price = Math.round(f.price * flightMultiplier);
      if (luxuryRatio > 0.7) {
        f.airline = `First Class ${f.airline}`;
      } else if (luxuryRatio < 0.3) {
        f.airline = `Budget Saver ${f.airline}`;
      }
    });

    // Modify hotels
    updated.hotels.forEach(h => {
      h.price = Math.round(h.price * hotelMultiplier);
      if (luxuryRatio > 0.7) {
        h.name = `Palace & Suites ${h.name.replace('Budget', '').trim()}`;
        h.category = 'luxury';
      } else if (luxuryRatio < 0.3) {
        h.name = `Standard Lodge ${h.name.replace('Luxury', '').trim()}`;
        h.category = 'budget';
      } else {
        h.category = 'boutique';
      }
    });

    // Modify daily itinerary slot costs & names
    updated.dailyItinerary.forEach(day => {
      day.items.forEach(item => {
        if (item.cost > 0) {
          const oldCost = item.cost;
          item.cost = Math.round(item.cost * activityFoodMultiplier);
          if (luxuryRatio > 0.7 && item.cost > oldCost) {
            item.name = `[Premium] ${item.name.replace('[Saver]', '').replace('[Premium]', '').trim()}`;
          } else if (luxuryRatio < 0.3 && item.cost < oldCost) {
            item.name = `[Saver] ${item.name.replace('[Saver]', '').replace('[Premium]', '').trim()}`;
          } else {
            item.name = item.name.replace('[Saver] ', '').replace('[Premium] ', '');
          }
        }
      });
    });

    // Recalculate totals
    const flightCost = Math.round((updated.flights[0]?.price || 300) * 2);
    const totalDays = updated.dailyItinerary.length || 7;
    const hotelCost = Math.round((updated.hotels[0]?.price || 150) * totalDays);
    
    let activityTotal = 0;
    updated.dailyItinerary.forEach(day => {
      day.items.forEach(item => {
        if (item.type !== 'breakfast' && item.type !== 'lunch' && item.type !== 'dinner' && item.type !== 'coffee') {
          activityTotal += item.cost;
        }
      });
    });

    let foodTotal = 0;
    updated.dailyItinerary.forEach(day => {
      day.items.forEach(item => {
        if (item.type === 'breakfast' || item.type === 'lunch' || item.type === 'dinner' || item.type === 'coffee') {
          foodTotal += item.cost;
        }
      });
    });

    updated.estimatedBudget = {
      flights: flightCost,
      hotels: hotelCost,
      activities: activityTotal,
      food: foodTotal,
      other: Math.round((flightCost + hotelCost) * 0.05),
      total: flightCost + hotelCost + activityTotal + foodTotal + Math.round((flightCost + hotelCost) * 0.05)
    };

    let explanation = "";
    if (luxuryRatio > 0.7) {
      explanation = `AI Optimizer: Upgraded your stay to Five-Star Luxury suites, converted your flights to Premium First Class, and allocated top-tier Michelin-inspired gourmet tasting reservations in your daily timeline.`;
    } else if (luxuryRatio < 0.3) {
      explanation = `AI Optimizer: Reduced travel expenses by swapping rooms for clean budget lodges, booking economy savers flights, and substituting fine-dining slots with authentic street food and free viewpoints.`;
    } else {
      explanation = `AI Optimizer: Balanced your trip with highly rated boutique style hotels, standard direct flights, and a mix of popular tourist sights and cozy local neighborhood bistros.`;
    }

    return {
      updatedTripData: updated,
      explanation
    };
  },

  generateMockItinerary(
    destination: string,
    budget: number,
    startDate: string,
    endDate: string,
    travelers: number,
    vacationType: string,
    additionalNotes?: string,
    personality?: string
  ): GeneratedItinerary {
    const destKey = destination.toLowerCase().trim();
    let template: DestinationData = mockDestinations.paris;

    if (destKey.includes('tokyo') || destKey.includes('japan')) {
      template = mockDestinations.tokyo;
    } else if (destKey.includes('maui') || destKey.includes('hawaii')) {
      template = mockDestinations.maui;
    } else {
      template = this.createDynamicTemplate(destination);
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;

    let selectedFlights = [...template.flights];
    let selectedHotels = [...template.hotels];

    if (budget < 2000) {
      selectedHotels = selectedHotels.filter(h => h.category === 'budget' || h.category === 'hostel');
    } else if (budget > 6000) {
      selectedHotels = selectedHotels.filter(h => h.category === 'luxury' || h.category === 'resort');
    }

    if (selectedFlights.length === 0) selectedFlights = [template.flights[0]];
    if (selectedHotels.length === 0) selectedHotels = [template.hotels[0]];

    const hotel = selectedHotels[0];
    const flight = selectedFlights[0];

    const flightCost = Math.round(flight.price * travelers);
    const hotelCost = Math.round(hotel.price * totalDays);
    const budgetLeft = Math.max(300, budget - flightCost - hotelCost);
    const activityCost = Math.round(budgetLeft * 0.35);
    const foodCost = Math.round(budgetLeft * 0.45);
    const otherCost = Math.round(budgetLeft * 0.20);
    const totalEstimate = flightCost + hotelCost + activityCost + foodCost + otherCost;

    const dailyItinerary = [];
    const dateCursor = new Date(start);

    for (let day = 1; day <= totalDays; day++) {
      const formattedDate = dateCursor.toISOString().split('T')[0];
      
      let morningAct = template.activities.tourist[day % template.activities.tourist.length];
      let afternoonAct = template.activities.relaxing[day % template.activities.relaxing.length];
      let eveningAct = template.activities.nightlife[day % template.activities.nightlife.length] || template.activities.food[day % template.activities.food.length];

      if (vacationType.toLowerCase() === 'adventure') {
        morningAct = template.activities.adventure[day % template.activities.adventure.length] || morningAct;
      }

      dailyItinerary.push({
        day,
        date: formattedDate,
        title: `Explore ${template.city} Sights`,
        items: [
          {
            time: "08:30 AM",
            type: "breakfast" as const,
            name: `Le Petit Café de ${template.city}`,
            description: "Freshly baked morning pastries, local marmalades, and fruit bowls.",
            cost: 15,
            location: "Local Quarter",
            coordinates: { lat: template.baseLat + 0.001, lng: template.baseLng + 0.001 },
            walkingDistance: "0.1 miles",
            estimatedTime: "45 mins"
          },
          {
            time: "09:30 AM",
            type: "coffee" as const,
            name: "Origin Single Roasters",
            description: "Sip pour-over single origin coffee in an industrial micro-roastery.",
            cost: 6,
            location: "Arts District",
            coordinates: { lat: template.baseLat + 0.002, lng: template.baseLng - 0.002 },
            walkingDistance: "0.2 miles",
            estimatedTime: "30 mins"
          },
          {
            time: "10:15 AM",
            type: "morning" as const,
            name: morningAct?.name || "Historic Square Tour",
            description: morningAct?.description || "Explore ancient columns and public walking routes.",
            cost: morningAct?.cost || 0,
            location: morningAct?.distance || "City Center",
            coordinates: morningAct?.coordinates || { lat: template.baseLat, lng: template.baseLng },
            walkingDistance: "0.5 miles",
            estimatedTime: "2 hours"
          },
          {
            time: "01:00 PM",
            type: "lunch" as const,
            name: "The Garden Bistro",
            description: "Light seasonal lunch salads, fresh flatbreads, and lemon press.",
            cost: 22,
            location: "Downtown Alleys",
            coordinates: { lat: template.baseLat - 0.001, lng: template.baseLng + 0.003 },
            walkingDistance: "0.3 miles",
            estimatedTime: "1 hour"
          },
          {
            time: "02:30 PM",
            type: "afternoon" as const,
            name: afternoonAct?.name || "Boutique Street Walking",
            description: afternoonAct?.description || "Stroll along historic channels and browse small local craft shops.",
            cost: afternoonAct?.cost || 0,
            location: afternoonAct?.distance || "Artisan Alley",
            coordinates: afternoonAct?.coordinates || { lat: template.baseLat + 0.003, lng: template.baseLng - 0.001 },
            walkingDistance: "0.4 miles",
            estimatedTime: "2.5 hours"
          },
          {
            time: "06:00 PM",
            type: "sunset" as const,
            name: "The Golden Overlook Terrace",
            description: "Stand atop the old library roof to watch the sun sink below the horizon.",
            cost: 0,
            location: "Scenic Viewpoint",
            coordinates: { lat: template.baseLat - 0.004, lng: template.baseLng - 0.004 },
            walkingDistance: "0.3 miles",
            estimatedTime: "45 mins"
          },
          {
            time: "07:30 PM",
            type: "dinner" as const,
            name: `Osteria de ${template.city}`,
            description: "Enjoy candlelit three-course seasonal meals featuring signature regional recipes.",
            cost: 45,
            location: "Theatre District",
            coordinates: { lat: template.baseLat + 0.005, lng: template.baseLng + 0.005 },
            walkingDistance: "0.6 miles",
            estimatedTime: "2 hours"
          },
          {
            time: "09:45 PM",
            type: "nightlife" as const,
            name: eveningAct?.name || "Acoustic Cellar Lounge",
            description: eveningAct?.description || "Wind down with regional draft beers and unplugged acoustic guitar covers.",
            cost: eveningAct?.cost || 15,
            location: "Entertainment Quarter",
            coordinates: eveningAct?.coordinates || { lat: template.baseLat - 0.002, lng: template.baseLng + 0.004 },
            walkingDistance: "0.2 miles",
            estimatedTime: "2 hours"
          },
          {
            time: "11:45 PM",
            type: "transportation" as const,
            name: "Local Concierge Eco-Shuttle",
            description: "A comfortable, pre-arranged ride back to your hotel quarters.",
            cost: 15,
            location: "Hotel Return",
            coordinates: { lat: template.baseLat, lng: template.baseLng },
            walkingDistance: "0 miles",
            estimatedTime: "20 mins"
          }
        ]
      });

      dateCursor.setDate(dateCursor.getDate() + 1);
    }

    return {
      summary: `A V3 premium ${totalDays}-day ${vacationType.toLowerCase()} vacation to ${template.city}, ${template.country} specifically customized for the ${personality || 'Hidden Gem Hunter'} travel personality. Centered around ${hotel.name}, the trip includes optimized flights, 9 detailed daily itinerary slots, walkability routes, secret viewpoints, and local event schedules fitting a $${budget} budget.`,
      image: template.image,
      baseLat: template.baseLat,
      baseLng: template.baseLng,
      intelligence: template.intelligence,
      monthlyData: template.monthlyData,
      hiddenGems: template.hiddenGems,
      estimatedBudget: {
        total: totalEstimate,
        flights: flightCost,
        hotels: hotelCost,
        activities: activityCost,
        food: foodCost,
        other: otherCost
      },
      flights: selectedFlights,
      hotels: selectedHotels,
      activities: Object.values(template.activities).flat().slice(0, 12),
      events: template.events,
      weather: template.weather,
      bestTimeToVisit: template.bestTimeToVisit,
      safetyTips: template.safetyTips,
      localCustoms: template.localCustoms,
      moneySavingTips: template.moneySavingTips,
      packingList: template.packingList,
      dailyItinerary,
      
      // V3 fields integration
      pulse: template.pulse,
      photography: template.photography,
      travelConnectScore: template.travelConnectScore
    };
  },

  createDynamicTemplate(cityName: string): DestinationData {
    const capitalizedCity = cityName.charAt(0).toUpperCase() + cityName.slice(1);
    const country = "Europe";

    return {
      city: capitalizedCity,
      country: country,
      image: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&auto=format&fit=crop&q=80",
      tagline: `Unveil the magic of ${capitalizedCity}.`,
      description: `A fantastic, highly requested vacation spot known for its vibrant local culture, scenic streets, stunning dining hotspots, and welcoming community.`,
      weather: "Mild and temperate (12-24°C) for most of the year. Soft coastal breezes make outdoor walking enjoyable.",
      bestTimeToVisit: "May to October, when sunny days are frequent and outdoor festivals are in full swing.",
      safetyTips: ["Store travel documents securely.", "Stick to well-lit public paths during late evenings."],
      localCustoms: ["A polite nod is standard.", "Tipping of 10-15% is customary."],
      moneySavingTips: ["Look for city travel passes.", "Eat breakfast at local corner bakeries."],
      packingList: ["Versatile layers", "Sturdy walking shoes"],
      baseLat: 40.7128,
      baseLng: -74.0060,
      intelligence: fallbackIntelligence,
      monthlyData: fallbackMonthlyData(capitalizedCity),
      hiddenGems: fallbackHiddenGems(capitalizedCity),
      flights: [
        { airline: "Global Airways", price: 590, duration: "8h 15m", layovers: 0, departureTime: "10:30", arrivalTime: "22:45" },
        { airline: "National Carrier", price: 420, duration: "10h 30m", layovers: 1, departureTime: "14:15", arrivalTime: "04:45" }
      ],
      hotels: [
        { name: `The ${capitalizedCity} Grand Hotel`, photo: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&auto=format&fit=crop&q=80", price: 220, rating: 4.6, amenities: ["Breakfast", "Wi-Fi", "Pool"], distance: "0.4 miles from Eiffel Tower", coordinates: { lat: 40.7130, lng: -74.0058 }, category: "boutique" },
        { name: `${capitalizedCity} Central Inn`, photo: "https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800&auto=format&fit=crop&q=80", price: 110, rating: 4.2, amenities: ["Free Wi-Fi", "AC"], distance: "1.1 miles from Louvre Museum", coordinates: { lat: 40.7145, lng: -74.0032 }, category: "budget" }
      ],
      activities: {
        relaxing: [{ name: `Stroll through ${capitalizedCity} Park`, photo: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&auto=format&fit=crop&q=80", rating: 4.7, cost: 0, distance: "0.2 miles", timeNeeded: "2h", mapsLink: "https://maps.google.com", description: "Walk along manicured lake paths, feed the swans.", coordinates: { lat: 40.7118, lng: -74.0082 } }],
        tourist: [{ name: `Historic ${capitalizedCity} Landmark Tour`, photo: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=600&auto=format&fit=crop&q=80", rating: 4.8, cost: 15, distance: "0.5 miles", timeNeeded: "3h", mapsLink: "https://maps.google.com", description: "A guided walk covering the ancient history.", coordinates: { lat: 40.7140, lng: -74.0068 } }],
        local: [], gems: [], food: [], shopping: [], nature: [], nightlife: [], adventure: []
      },
      events: [],
      pulse: {
        currentPopularity: 85,
        trendingDirection: 'stable',
        trendingValue: 0.5,
        estimatedCrowds: "Moderate",
        currentWeather: "22°C, Sunny",
        currentHotelAvg: 180,
        currentFlightAvg: 510,
        eventsThisWeek: ["Arts Showcase", "Historical walking panels"],
        bestPhotoConditions: "Clear sky visibility. Golden sunset around 7:15 PM.",
        overallAiRec: "A pleasant and stable vacation getaway offering nice local culture.",
        weeklyTrendHistory: {
          weeks: ["W1", "W2", "W3", "W4", "W5", "W6"],
          crowds: [60, 65, 70, 75, 80, 85],
          hotelPrices: [160, 170, 175, 180, 190, 180],
          flightPrices: [480, 490, 500, 510, 530, 510]
        }
      },
      photography: {
        photographyScore: 84,
        goldenHourQuality: 80,
        sunriseQuality: 75,
        sunsetQuality: 82,
        scenicDiversity: 78,
        mostPhotographedAreas: ["City Center Park", "Grand Entrance Gates"],
        photoHeatmap: [
          { name: "Central Park", lat: 40.7118, lng: -74.0082, intensity: 85 },
          { name: "Main Avenue", lat: 40.7130, lng: -74.0058, intensity: 75 }
        ]
      },
      travelConnectScore: {
        overall: 85,
        weather: 80,
        budget: 75,
        photography: 84,
        food: 80,
        adventure: 75,
        relaxation: 80,
        family: 80,
        romance: 80,
        safety: 85,
        nightlife: 70,
        walkability: 75,
        recommendation: `Recommended for travelers looking for a comfortable stay in ${capitalizedCity} fitting standard budget thresholds.`
      }
    };
  },

  generateMockChatUpdate(currentItinerary: GeneratedItinerary, message: string): { updatedTripData: GeneratedItinerary; systemMessage: string } {
    const updated = JSON.parse(JSON.stringify(currentItinerary)) as GeneratedItinerary;
    const cleanMsg = message.toLowerCase();
    let sysMsg = "I have updated your itinerary based on your request.";

    if (cleanMsg.includes('cheaper') || cleanMsg.includes('budget')) {
      updated.flights.forEach(f => { f.price = Math.round(f.price * 0.7); });
      updated.hotels.forEach(h => { h.price = Math.round(h.price * 0.65); h.name = "Budget " + h.name; });
      updated.dailyItinerary.forEach(day => {
        day.items.forEach(item => {
          if (item.cost > 0) {
            item.cost = Math.round(item.cost * 0.5);
            item.name = "[Saver] " + item.name;
          }
        });
      });
      sysMsg = "I've reduced prices across flights, hotel matches, and activity costs to fit a tighter budget threshold.";
    } else if (cleanMsg.includes('luxury') || cleanMsg.includes('premium')) {
      updated.flights.forEach(f => { f.airline = "Premium First Class"; f.price = Math.round(f.price * 2.1); });
      updated.hotels.forEach(h => { h.price = Math.round(h.price * 2.5); h.name = "Luxury Palace " + h.name; h.category = 'luxury'; });
      sysMsg = "I've upgraded your travel arrangements to five-star accommodations and premium first-class flights.";
    } else if (cleanMsg.includes('hike') || cleanMsg.includes('nature')) {
      updated.dailyItinerary.forEach(day => {
        day.items.forEach(item => {
          if (item.type === 'afternoon') {
            item.name = "Eco-Nature Forest Trek";
            item.description = "A wonderful hiking trail showing spectacular forest lookouts and local streams.";
            item.cost = 5;
          }
        });
      });
      sysMsg = "I've injected outdoor nature trails and hiking routes into your afternoon schedules.";
    }

    return {
      updatedTripData: updated,
      systemMessage: sysMsg
    };
  }
};
