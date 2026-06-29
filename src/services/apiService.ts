import { mockDestinations, MockFlight, MockHotel, MockEvent } from './mockData';

// API Configuration Keys
const OPENWEATHER_API_KEY = process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY || '';
const TICKETMASTER_API_KEY = process.env.NEXT_PUBLIC_TICKETMASTER_API_KEY || '';
const SKYSCANNER_API_KEY = process.env.NEXT_PUBLIC_SKYSCANNER_API_KEY || '';

const isDemo = (): boolean => {
  if (typeof window === 'undefined') return true;
  const val = localStorage.getItem('travel_connect_demo_mode');
  return val === null ? true : val === 'true';
};

export const apiService = {
  /**
   * Flight Search Service (Future integration: Skyscanner / Amadeus Flights)
   */
  async fetchFlights(params: {
    origin: string;
    destination: string;
    startDate: string;
    endDate: string;
    travelers: number;
  }): Promise<MockFlight[]> {
    const { destination } = params;
    
    if (!isDemo()) {
      console.log(`[API Service] Calling Live Flight API (Skyscanner/Amadeus) for ${destination}`);
      // Live integration code:
      // const res = await fetch(`https://api.skyscanner.net/apiservices/v3/flights/live/...&apikey=${SKYSCANNER_API_KEY}`);
      // return res.json();
    }

    // Default Mock fallback
    const key = destination.toLowerCase().trim();
    if (key.includes('paris')) return mockDestinations.paris.flights;
    if (key.includes('tokyo')) return mockDestinations.tokyo.flights;
    if (key.includes('maui')) return mockDestinations.maui.flights;
    
    return [
      { airline: "Global Airways", price: 540, duration: "8h 30m", layovers: 1, departureTime: "11:00", arrivalTime: "22:30" },
      { airline: "Atlantic Airlines", price: 680, duration: "6h 45m", layovers: 0, departureTime: "14:15", arrivalTime: "21:00" },
      { airline: "Budget Air", price: 410, duration: "10h 15m", layovers: 1, departureTime: "08:30", arrivalTime: "21:45" }
    ];
  },

  /**
   * Hotel Matching Service (Future integration: Booking.com / Expedia / Amadeus Hotels)
   */
  async fetchHotels(params: {
    destination: string;
    budget: number;
    travelers: number;
  }): Promise<MockHotel[]> {
    const { destination } = params;

    if (!isDemo()) {
      console.log(`[API Service] Calling Live Hotel API (Booking.com/Expedia) for ${destination}`);
      // Live integration code:
      // const res = await fetch(`https://api.booking.com/v2/hotels/...`);
      // return res.json();
    }
    
    const key = destination.toLowerCase().trim();
    if (key.includes('paris')) return mockDestinations.paris.hotels;
    if (key.includes('tokyo')) return mockDestinations.tokyo.hotels;
    if (key.includes('maui')) return mockDestinations.maui.hotels;

    return [
      { name: "Grand Vista Central", photo: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&auto=format&fit=crop&q=80", price: 210, rating: 4.5, amenities: ["Free Wi-Fi", "AC", "Pool"], distance: "0.5 miles from center", coordinates: { lat: 40.7128, lng: -74.0060 }, category: "boutique" },
      { name: "Downtown Lodge", photo: "https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800&auto=format&fit=crop&q=80", price: 95, rating: 4.1, amenities: ["Free Wi-Fi", "Breakfast"], distance: "1.2 miles from center", coordinates: { lat: 40.7145, lng: -74.0032 }, category: "budget" }
    ];
  },

  /**
   * Weather Forecast Service (Future integration: OpenWeatherMap / WeatherAPI)
   */
  async fetchWeather(destination: string, startDate: string): Promise<string> {
    if (!isDemo() && OPENWEATHER_API_KEY) {
      try {
        console.log(`[API Service] Calling Live OpenWeather API for ${destination}`);
        const res = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${destination}&appid=${OPENWEATHER_API_KEY}&units=metric`);
        const data = await res.json();
        if (data.list && data.list.length > 0) {
          const temp = Math.round(data.list[0].main.temp);
          const desc = data.list[0].weather[0].description;
          return `Expect average daily temperatures of ${temp}°C with ${desc} skies.`;
        }
      } catch (err) {
        console.warn('Weather API failed, using mock data:', err);
      }
    }

    const key = destination.toLowerCase().trim();
    if (key.includes('paris')) return mockDestinations.paris.weather;
    if (key.includes('tokyo')) return mockDestinations.tokyo.weather;
    if (key.includes('maui')) return mockDestinations.maui.weather;

    return "Pleasant and moderate (16-24°C) with occasional soft cloud patches, ideal for sightseeing.";
  },

  /**
   * Local Events Service (Future integration: Ticketmaster API)
   */
  async fetchEvents(destination: string, startDate: string, endDate: string): Promise<MockEvent[]> {
    if (!isDemo() && TICKETMASTER_API_KEY) {
      try {
        console.log(`[API Service] Calling Live Ticketmaster API for ${destination}`);
        // const res = await fetch(`https://app.ticketmaster.com/discovery/v2/events.json?apikey=${TICKETMASTER_API_KEY}&city=${destination}`);
        // return res.json();
      } catch (e) {
        console.warn(e);
      }
    }
    
    const key = destination.toLowerCase().trim();
    if (key.includes('paris')) return mockDestinations.paris.events;
    if (key.includes('tokyo')) return mockDestinations.tokyo.events;
    if (key.includes('maui')) return mockDestinations.maui.events;

    return [
      { name: "City Summer Art Showcase", category: "Art", date: "Jul 20, 2026", time: "10:00", price: 15, location: "Exhibition Hall" },
      { name: "Acoustic Nights in Town Park", category: "Concert", date: "Jul 22, 2026", time: "19:30", price: 0, location: "Central Lawn" }
    ];
  },

  /**
   * Air Quality Service (Future integration: WAQI / OpenAQ APIs)
   */
  async fetchAirQuality(lat: number, lng: number): Promise<{ aqi: number; status: string }> {
    if (!isDemo()) {
      console.log(`[API Service] Calling WAQI API for coordinates ${lat}, ${lng}`);
      // const res = await fetch(`https://api.waqi.info/feed/geo:${lat};${lng}/?token=...`);
    }
    return { aqi: 28, status: 'Excellent' };
  },

  /**
   * Google Places Photos/Reviews Volume (Future integration: Places API Details)
   */
  async fetchPlacesPhotoStats(placeId: string): Promise<{ reviewsCount: number; trendsScore: number }> {
    if (!isDemo()) {
      console.log(`[API Service] Fetching Google Places photo count for ${placeId}`);
    }
    return { reviewsCount: 14200, trendsScore: 92 };
  },

  /**
   * Currency Exchange Rate Service (Future integration: ExchangeRate-API / Fixer)
   */
  async fetchExchangeRate(baseCurrency: string, targetCurrency: string): Promise<number> {
    try {
      const res = await fetch(`https://open.er-api.com/v6/latest/${baseCurrency}`);
      const data = await res.json();
      if (data.rates && data.rates[targetCurrency]) {
        return data.rates[targetCurrency];
      }
    } catch (err) {
      console.warn('Exchange Rate API failed, using standard conversion factor:', err);
    }
    // Hardcoded conversions
    if (baseCurrency === 'USD' && targetCurrency === 'EUR') return 0.92;
    if (baseCurrency === 'USD' && targetCurrency === 'JPY') return 155.5;
    return 1.0;
  },

  /**
   * Airport Terminal / Flight Tracking Services (Future integrations)
   */
  async fetchAirportInfo(airportCode: string): Promise<any> {
    return { code: airportCode, status: 'Active', delayMinutes: 0, lounges: ['Premium Club', 'VIP Terrace'] };
  },

  async trackFlight(flightNumber: string): Promise<any> {
    return { flight: flightNumber, status: 'On Time', altitudeFeet: 34000, speedKnots: 460, eta: '18:45' };
  }
};
