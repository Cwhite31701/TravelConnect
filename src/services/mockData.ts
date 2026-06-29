export interface MockFlight {
  airline: string;
  price: number;
  duration: string;
  layovers: number;
  departureTime: string;
  arrivalTime: string;
}

export interface MockHotel {
  name: string;
  photo: string;
  price: number;
  rating: number;
  amenities: string[];
  distance: string;
  coordinates: { lat: number; lng: number };
  category: 'budget' | 'luxury' | 'beachfront' | 'family' | 'adults-only' | 'resort' | 'boutique' | 'hostel';
}

export interface MockActivity {
  name: string;
  photo: string;
  rating: number;
  cost: number;
  distance: string;
  timeNeeded: string;
  mapsLink: string;
  description: string;
  coordinates: { lat: number; lng: number };
}

export interface MockEvent {
  name: string;
  category: 'Concert' | 'Sports' | 'Festival' | 'Market' | 'Art' | 'Holiday' | 'Food' | 'Performance' | 'Movie';
  date: string;
  time: string;
  price: number;
  location: string;
  coordinates?: { lat: number; lng: number };
}

export interface MonthIntelligence {
  monthName: string;
  weatherScore: number; // 0-100
  temp: number; // Celsius
  rainfall: number; // mm
  humidity: number; // %
  crowdLevel: number; // 1-10
  hotelPriceFactor: number; // e.g. 0.8 is cheap, 1.3 is expensive
  flightPriceFactor: number; // e.g. 0.9, 1.4
  airQuality: string; // Good, Moderate, Poor
  sunsetQuality: number; // 1-10
  oceanTemp: number; // Celsius
  photoConditions: string; // Ideal, Good, Overcast, Poor
  highlights: string[];
  daylightHours: number; // V3 Daylight hours
  explanation: string; // V3 Monthly reasoning
}

export interface DestinationIntelligence {
  overallScore: number;
  weather: number;
  crowds: number;
  safety: number;
  walkability: number;
  affordability: number;
  food: number;
  nightlife: number;
  photography: number;
  beach: number;
  nature: number;
  familyFriendly: number;
  romantic: number;
  adventure: number;
  localExperience: number;
  
  // V3 specific intelligence items
  uvIndex: number;
  sunsetQuality: number;
  rainProbability: number;
  oceanTemp: number;
  airQualityIndex: number; // AQI (0-500)
  beachConditions: string; // e.g. "Excellent", "Gentle Waves", "Heavy Surf"
}

export interface HiddenGem {
  name: string;
  category: 'beach' | 'restaurant' | 'viewpoint' | 'drive' | 'cafe' | 'market' | 'town' | 'nature';
  description: string;
  whyUnique: string;
  photo: string;
  coordinates: { lat: number; lng: number };
}

export interface DestinationPulseData {
  currentPopularity: number; // 0-100
  trendingDirection: 'up' | 'down' | 'stable';
  trendingValue: number; // % change
  estimatedCrowds: string; // "Low" | "Moderate" | "Busy"
  currentWeather: string;
  currentHotelAvg: number;
  currentFlightAvg: number;
  eventsThisWeek: string[];
  bestPhotoConditions: string;
  overallAiRec: string;
  weeklyTrendHistory: {
    weeks: string[]; // e.g., ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5", "Week 6"]
    crowds: number[]; // 0-100
    hotelPrices: number[]; // USD
    flightPrices: number[]; // USD
  };
}

export interface PhotographyIntel {
  photographyScore: number; // 0-100
  goldenHourQuality: number; // 0-100
  sunriseQuality: number; // 0-100
  sunsetQuality: number; // 0-100
  scenicDiversity: number; // 0-100
  mostPhotographedAreas: string[];
  photoHeatmap: Array<{ name: string; lat: number; lng: number; intensity: number }>;
}

export interface TravelConnectScoreCard {
  overall: number;
  weather: number;
  budget: number;
  photography: number;
  food: number;
  adventure: number;
  relaxation: number;
  family: number;
  romance: number;
  safety: number;
  nightlife: number;
  walkability: number;
  recommendation: string;
}

export interface DestinationData {
  city: string;
  country: string;
  image: string;
  tagline: string;
  description: string;
  weather: string;
  bestTimeToVisit: string;
  safetyTips: string[];
  localCustoms: string[];
  moneySavingTips: string[];
  packingList: string[];
  baseLat: number;
  baseLng: number;
  intelligence: DestinationIntelligence;
  monthlyData: MonthIntelligence[];
  hiddenGems: HiddenGem[];
  flights: MockFlight[];
  hotels: MockHotel[];
  activities: {
    relaxing: MockActivity[];
    tourist: MockActivity[];
    local: MockActivity[];
    gems: MockActivity[];
    food: MockActivity[];
    shopping: MockActivity[];
    nature: MockActivity[];
    nightlife: MockActivity[];
    adventure: MockActivity[];
  };
  events: MockEvent[];
  
  // V3 specific sections
  pulse: DestinationPulseData;
  photography: PhotographyIntel;
  travelConnectScore: TravelConnectScoreCard;
}

// Global list of months for climate dashboards
export const monthsList = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

export const mockDestinations: Record<string, DestinationData> = {
  paris: {
    city: "Paris",
    country: "France",
    image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&auto=format&fit=crop&q=80",
    tagline: "The City of Light and romance.",
    description: "Paris, France's capital, is a major European city and a global center for art, fashion, gastronomy and culture. Its 19th-century cityscape is crisscrossed by wide boulevards and the River Seine.",
    weather: "Spring/Autumn (10-20°C) is pleasant and perfect for strolling. Summer (15-28°C) is warm but can get crowded. Winter (3-8°C) is chilly but magical with holiday lights.",
    bestTimeToVisit: "April to June and September to November, when the weather is mild and tourist crowds are manageable.",
    safetyTips: [
      "Be extremely vigilant against pickpockets around major sites like the Eiffel Tower, Louvre, and on the Metro.",
      "Avoid unofficial taxis; use official ranks or ride-hailing apps like Uber.",
      "Keep your phone and bags close in outdoor cafes."
    ],
    localCustoms: [
      "Always greet shopkeepers with a polite 'Bonjour' or 'Bonsoir' before speaking.",
      "Service is included in bills (service compris), but leaving a small cash tip (1-2€) for good service is appreciated.",
      "Keep your voice level moderate in restaurants and public transport."
    ],
    moneySavingTips: [
      "Buy a Navigo weekly pass rather than individual rides.",
      "Many museums are free on the first Sunday of the month.",
      "Enjoy a picnic along the Seine rather than dining out every meal."
    ],
    packingList: [
      "Comfortable walking shoes (essential for cobblestones)",
      "Smart-casual evening wear (Parisian style leans chic)",
      "An umbrella or light raincoat",
      "A crossbody bag with zip closures"
    ],
    baseLat: 48.8566,
    baseLng: 2.3522,
    intelligence: {
      overallScore: 92,
      weather: 78,
      crowds: 4,
      safety: 82,
      walkability: 96,
      affordability: 60,
      food: 98,
      nightlife: 92,
      photography: 96,
      beach: 20,
      nature: 65,
      familyFriendly: 84,
      romantic: 99,
      adventure: 45,
      localExperience: 88,
      uvIndex: 4,
      sunsetQuality: 9,
      rainProbability: 25,
      oceanTemp: 14,
      airQualityIndex: 42,
      beachConditions: "None (River Seine Seine Plages only)"
    },
    monthlyData: [
      { monthName: 'Jan', weatherScore: 40, temp: 5, rainfall: 50, humidity: 82, crowdLevel: 2, hotelPriceFactor: 0.7, flightPriceFactor: 0.75, airQuality: 'Good', sunsetQuality: 6, oceanTemp: 8, photoConditions: 'Overcast', highlights: ['Winter Sales (Les Soldes)', 'Fewer tourists'], daylightHours: 8.5, explanation: "Chilly and dark, but hotels are 30% cheaper. Perfect for museum-heavy itineraries." },
      { monthName: 'Feb', weatherScore: 45, temp: 6, rainfall: 45, humidity: 80, crowdLevel: 3, hotelPriceFactor: 0.75, flightPriceFactor: 0.8, airQuality: 'Good', sunsetQuality: 6, oceanTemp: 8, photoConditions: 'Overcast', highlights: ['Valentine\'s Day in Paris'], daylightHours: 10, explanation: "Quiet streets and romantic vibes. Mild winter chill is highly bearable." },
      { monthName: 'Mar', weatherScore: 60, temp: 10, rainfall: 42, humidity: 75, crowdLevel: 4, hotelPriceFactor: 0.85, flightPriceFactor: 0.9, airQuality: 'Good', sunsetQuality: 7, oceanTemp: 9, photoConditions: 'Good', highlights: ['Spring blossoms starting'], daylightHours: 12, explanation: "Spring begins to bloom, daylight reaches 12 hours, crowds are moderate." },
      { monthName: 'Apr', weatherScore: 82, temp: 15, rainfall: 45, humidity: 70, crowdLevel: 6, hotelPriceFactor: 1.1, flightPriceFactor: 1.1, airQuality: 'Good', sunsetQuality: 8, oceanTemp: 10, photoConditions: 'Ideal', highlights: ['Paris Marathon', 'Cherry Blossoms'], daylightHours: 13.5, explanation: "Late April offers excellent weather, medium crowds, and beautiful cherry blossom frames." },
      { monthName: 'May', weatherScore: 88, temp: 19, rainfall: 55, humidity: 68, crowdLevel: 7, hotelPriceFactor: 1.2, flightPriceFactor: 1.2, airQuality: 'Good', sunsetQuality: 8.5, oceanTemp: 12, photoConditions: 'Ideal', highlights: ['Museum Night', 'French Open Tennis'], daylightHours: 15, explanation: "Exceptional daylight (15h). Ideal weather for terrace dinners and strolls." },
      { monthName: 'Jun', weatherScore: 92, temp: 23, rainfall: 48, humidity: 65, crowdLevel: 8, hotelPriceFactor: 1.3, flightPriceFactor: 1.3, airQuality: 'Moderate', sunsetQuality: 9, oceanTemp: 15, photoConditions: 'Ideal', highlights: ['Fête de la Musique', 'Seine picnics'], daylightHours: 16, explanation: "Prime summer conditions. High pricing, but sunset at 10 PM creates a magical atmosphere." },
      { monthName: 'Jul', weatherScore: 88, temp: 26, rainfall: 50, humidity: 60, crowdLevel: 9, hotelPriceFactor: 1.4, flightPriceFactor: 1.4, airQuality: 'Moderate', sunsetQuality: 9, oceanTemp: 18, photoConditions: 'Ideal', highlights: ['Bastille Day (July 14)', 'Paris Plages (Seine beaches)'], daylightHours: 15.5, explanation: "Peak summer rush. High prices, but events and festivals are at their maximum." },
      { monthName: 'Aug', weatherScore: 85, temp: 26, rainfall: 48, humidity: 62, crowdLevel: 8, hotelPriceFactor: 1.2, flightPriceFactor: 1.3, airQuality: 'Moderate', sunsetQuality: 8.5, oceanTemp: 19, photoConditions: 'Ideal', highlights: ['Quiet streets (locals leave)', 'Cinema au Clair de Lune'], daylightHours: 14.5, explanation: "Locals leave for vacation. Streets are quieter, though some restaurants close." },
      { monthName: 'Sep', weatherScore: 90, temp: 21, rainfall: 50, humidity: 68, crowdLevel: 7, hotelPriceFactor: 1.25, flightPriceFactor: 1.2, airQuality: 'Good', sunsetQuality: 8, oceanTemp: 17, photoConditions: 'Ideal', highlights: ['European Heritage Days', 'Autumn foliage'], daylightHours: 12.5, explanation: "Late September has ideal mild weather, gold light, and lower crowd levels." },
      { monthName: 'Oct', weatherScore: 72, temp: 16, rainfall: 54, humidity: 74, crowdLevel: 5, hotelPriceFactor: 1.0, flightPriceFactor: 0.95, airQuality: 'Good', sunsetQuality: 7.5, oceanTemp: 14, photoConditions: 'Good', highlights: ['Nuit Blanche (All Night Art)', 'Grape Harvest in Montmartre'], daylightHours: 11, explanation: "Comfortable cool breeze, autumn colors, and hotel rates drop 20% below summer." },
      { monthName: 'Nov', weatherScore: 50, temp: 10, rainfall: 52, humidity: 80, crowdLevel: 3, hotelPriceFactor: 0.8, flightPriceFactor: 0.85, airQuality: 'Good', sunsetQuality: 6, oceanTemp: 11, photoConditions: 'Overcast', highlights: ['Beaujolais Nouveau festival'], daylightHours: 9.5, explanation: "Gray skies and chilly mornings, but very low crowds. Excellent budget month." },
      { monthName: 'Dec', weatherScore: 55, temp: 6, rainfall: 58, humidity: 84, crowdLevel: 6, hotelPriceFactor: 1.15, flightPriceFactor: 1.1, airQuality: 'Good', sunsetQuality: 6.5, oceanTemp: 9, photoConditions: 'Overcast', highlights: ['Christmas Markets', 'Champs-Élysées lights'], daylightHours: 8, explanation: "Festive decorations and holiday markets outshine the cold winter air." }
    ],
    hiddenGems: [
      { name: "La Petite Ceinture", category: "viewpoint", description: "An abandoned 19th-century railway line circling Paris, now reclaimed by nature as a quiet green walkway.", whyUnique: "Quiet overgrown railway trail in the middle of a massive city.", photo: "https://images.unsplash.com/photo-1549880338-65ddcdfd017b?w=600&auto=format&fit=crop&q=80", coordinates: { lat: 48.8322, lng: 2.3812 } },
      { name: "Square René-Viviani", category: "viewpoint", description: "A small public park containing the oldest planted tree in Paris, dating back to 1601.", whyUnique: "Features an unobstructed view of Notre-Dame Cathedral away from standard photo crowds.", photo: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600&auto=format&fit=crop&q=80", coordinates: { lat: 48.8521, lng: 2.3478 } },
      { name: "Du Pain et des Idées", category: "cafe", description: "An authentic historic bakery serving the absolute best escargot chocolat-pistache pastry in the city.", whyUnique: "Untouched 1889 painted-glass interior serving wood-fired ancient grains.", photo: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80", coordinates: { lat: 48.8712, lng: 2.3618 } }
    ],
    flights: [
      { airline: "Air France", price: 620, duration: "7h 45m", layovers: 0, departureTime: "17:30", arrivalTime: "07:15" },
      { airline: "Delta Air Lines", price: 580, duration: "8h 10m", layovers: 0, departureTime: "18:20", arrivalTime: "08:30" },
      { airline: "Lufthansa", price: 450, duration: "9h 55m", layovers: 1, departureTime: "14:15", arrivalTime: "06:10" }
    ],
    hotels: [
      {
        name: "Hôtel Plaza Athénée",
        photo: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&auto=format&fit=crop&q=80",
        price: 950,
        rating: 4.9,
        amenities: ["Spa", "Michelin Restaurant", "AC", "Concierge"],
        distance: "0.8 miles from Eiffel Tower",
        coordinates: { lat: 48.8661, lng: 2.3028 },
        category: "luxury"
      },
      {
        name: "Le Relais Saint-Germain",
        photo: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&auto=format&fit=crop&q=80",
        price: 340,
        rating: 4.7,
        amenities: ["Boutique Vibe", "Free Breakfast", "Wi-Fi"],
        distance: "0.2 miles from Luxembourg Gardens",
        coordinates: { lat: 48.8522, lng: 2.3387 },
        category: "boutique"
      },
      {
        name: "Hôtel Les Deux Gares",
        photo: "https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800&auto=format&fit=crop&q=80",
        price: 180,
        rating: 4.4,
        amenities: ["Fitness Room", "Bistro", "Wi-Fi"],
        distance: "1.5 miles from Louvre Museum",
        coordinates: { lat: 48.8798, lng: 2.3592 },
        category: "budget"
      }
    ],
    activities: {
      relaxing: [
        { name: "Stroll in Luxembourg Gardens", photo: "https://images.unsplash.com/photo-1549880338-65ddcdfd017b?w=600&auto=format&fit=crop&q=80", rating: 4.8, cost: 0, distance: "0.1 miles", timeNeeded: "2 hours", mapsLink: "https://maps.google.com/?q=Jardin+du+Luxembourg", description: "Grab a green metal chair, sit by the grand fountain, watch mini-sailboats.", coordinates: { lat: 48.8462, lng: 2.3371 } },
        { name: "Seine River Sunset Cruise", photo: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600&auto=format&fit=crop&q=80", rating: 4.6, cost: 18, distance: "1.2 miles", timeNeeded: "1 hour", mapsLink: "https://maps.google.com/?q=Seine+River+Cruise+Paris", description: "Float under historic bridges as monuments light up around you.", coordinates: { lat: 48.8624, lng: 2.3276 } }
      ],
      tourist: [
        { name: "Eiffel Tower Summit Access", photo: "https://images.unsplash.com/photo-1511739001486-6bfe10ce785f?w=600&auto=format&fit=crop&q=80", rating: 4.7, cost: 29, distance: "2.0 miles", timeNeeded: "2-3 hours", mapsLink: "https://maps.google.com/?q=Eiffel+Tower", description: "Ascend to the very top deck of Paris's iconic landmark for breathtaking 360-degree views.", coordinates: { lat: 48.8584, lng: 2.2945 } },
        { name: "Louvre Museum Highlights Tour", photo: "https://images.unsplash.com/photo-1597910037310-7cca1112674e?w=600&auto=format&fit=crop&q=80", rating: 4.8, cost: 22, distance: "0.8 miles", timeNeeded: "3-4 hours", mapsLink: "https://maps.google.com/?q=Louvre+Museum", description: "See the Mona Lisa and Venus de Milo in the world's largest art museum.", coordinates: { lat: 48.8606, lng: 2.3376 } }
      ],
      local: [
        { name: "Le Marais Artisan Market Walk", photo: "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop&q=80", rating: 4.7, cost: 0, distance: "1.4 miles", timeNeeded: "2 hours", mapsLink: "https://maps.google.com/?q=Le+Marais+Paris", description: "Wander through medieval streets, browse local clothing designers.", coordinates: { lat: 48.8575, lng: 2.3601 } }
      ],
      gems: [
        { name: "Musée de l'Orangerie Water Lilies", photo: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=600&auto=format&fit=crop&q=80", rating: 4.8, cost: 12, distance: "0.9 miles", timeNeeded: "1.5 hours", mapsLink: "https://maps.google.com/?q=Musee+de+lOrangerie", description: "A quieter alternative to the Louvre. Sit in oval rooms surrounded by Claude Monet's massive Water Lilies.", coordinates: { lat: 48.8638, lng: 2.3227 } }
      ],
      food: [
        { name: "Pastry & Chocolate Masterclass", photo: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80", rating: 4.9, cost: 85, distance: "1.6 miles", timeNeeded: "3 hours", mapsLink: "https://maps.google.com/?q=Paris+Pastry+School", description: "Learn the secrets of making the perfect French croissant.", coordinates: { lat: 48.8589, lng: 2.3468 } }
      ],
      shopping: [
        { name: "Vintage Browsing at Les Puces", photo: "https://images.unsplash.com/photo-1481437156560-3205a6a55735?w=600&auto=format&fit=crop&q=80", rating: 4.4, cost: 0, distance: "3.5 miles", timeNeeded: "3 hours", mapsLink: "https://maps.google.com/?q=Les+Puces+de+Saint-Ouen", description: "The world's largest flea market. Browse historic furniture and vintage garments.", coordinates: { lat: 48.9004, lng: 2.3419 } }
      ],
      nature: [
        { name: "Day Trip to Versailles Gardens", photo: "https://images.unsplash.com/photo-1608958416801-44737d9d20c5?w=600&auto=format&fit=crop&q=80", rating: 4.9, cost: 18, distance: "12 miles", timeNeeded: "5 hours", mapsLink: "https://maps.google.com/?q=Palace+of+Versailles", description: "Explore the vast, symmetrical gardens created by André Le Nôtre.", coordinates: { lat: 48.8048, lng: 2.1203 } }
      ],
      nightlife: [
        { name: "Jazz Night at Le Caveau de la Huchette", photo: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80", rating: 4.6, cost: 15, distance: "0.5 miles", timeNeeded: "3 hours", mapsLink: "https://maps.google.com/?q=Le+Caveau+de+la+Huchette", description: "Dance to live swing band in an underground stone cellar.", coordinates: { lat: 48.8529, lng: 2.3463 } }
      ],
      adventure: [
        { name: "Catacombs Underground Expedition", photo: "https://images.unsplash.com/photo-1582967788606-a171c1080cb0?w=600&auto=format&fit=crop&q=80", rating: 4.5, cost: 29, distance: "2.1 miles", timeNeeded: "2 hours", mapsLink: "https://maps.google.com/?q=Paris+Catacombs", description: "Descend 20 meters below the streets to explore historic tunnels.", coordinates: { lat: 48.8338, lng: 2.3324 } }
      ]
    },
    events: [
      { name: "Rock en Seine Music Festival", category: "Festival", date: "Aug 26, 2026", time: "16:00", price: 75, location: "Domaine National de Saint-Cloud", coordinates: { lat: 48.8378, lng: 2.2185 } },
      { name: "Paris Summer Jazz Series", category: "Concert", date: "Jul 15, 2026", time: "20:00", price: 30, location: "Parc Floral de Paris", coordinates: { lat: 48.8389, lng: 2.4431 } }
    ],
    pulse: {
      currentPopularity: 92,
      trendingDirection: 'up',
      trendingValue: 8.4,
      estimatedCrowds: "Busy",
      currentWeather: "19°C, Sunny intervals",
      currentHotelAvg: 340,
      currentFlightAvg: 580,
      eventsThisWeek: ["Louvre Late Night Showcase", "Jazz Cellar Jam Sessions"],
      bestPhotoConditions: "Golden Hour sunset around 8:45 PM near Seine banks.",
      overallAiRec: "Highly recommended. Mild spring warmth and daylight extending to 14 hours make late April/early May the prime week.",
      weeklyTrendHistory: {
        weeks: ["Wk 1", "Wk 2", "Wk 3", "Wk 4", "Wk 5", "Wk 6"],
        crowds: [60, 68, 72, 85, 90, 92],
        hotelPrices: [290, 310, 320, 350, 360, 340],
        flightPrices: [480, 520, 550, 600, 620, 580]
      }
    },
    photography: {
      photographyScore: 96,
      goldenHourQuality: 98,
      sunriseQuality: 90,
      sunsetQuality: 95,
      scenicDiversity: 88,
      mostPhotographedAreas: ["Eiffel Tower from Trocadéro", "Montmartre Sacré-Cœur Steps", "Pont Alexandre III"],
      photoHeatmap: [
        { name: "Trocadéro", lat: 48.8631, lng: 2.2878, intensity: 98 },
        { name: "Louvre Pyramid", lat: 48.8606, lng: 2.3376, intensity: 92 },
        { name: "Montmartre", lat: 48.8867, lng: 2.3431, intensity: 90 }
      ]
    },
    travelConnectScore: {
      overall: 92,
      weather: 78,
      budget: 62,
      photography: 96,
      food: 98,
      adventure: 45,
      relaxation: 70,
      family: 80,
      romance: 99,
      safety: 85,
      nightlife: 92,
      walkability: 96,
      recommendation: "Paris scores 92/100 because of its legendary dining, 96% walkability, and unmatched romantic photography views."
    }
  },
  tokyo: {
    city: "Tokyo",
    country: "Japan",
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800&auto=format&fit=crop&q=80",
    tagline: "Ultra-modern skylines meets historic shrines.",
    description: "Tokyo, Japan’s busy capital, mixes the ultramodern and the traditional, from neon-lit skyscrapers to historic temples. The opulent Meiji Shinto Shrine is known for its towering gate and surrounding woods.",
    weather: "Spring (10-18°C) is beautiful with cherry blossoms. Autumn (15-22°C) has comfortable weather and maples. Summer (25-35°C) is hot and humid. Winter (2-10°C) is cold but dry and sunny.",
    bestTimeToVisit: "March to May and September to November for optimal temperatures and foliage.",
    safetyTips: [
      "Tokyo is incredibly safe, but avoid touts offering cheap drinks in areas like Roppongi and Kabukicho.",
      "Carry your passport at all times, as required by Japanese law for foreigners.",
      "Stay behind the yellow lines on train platforms."
    ],
    localCustoms: [
      "No tipping anywhere. Staff will return it.",
      "Avoid eating or drinking while walking.",
      "Stand on the left side of escalators in Tokyo (the right side is for walking)."
    ],
    moneySavingTips: [
      "Eat lunch at high-end restaurants where 'lunch sets' cost half the price.",
      "Shop at 7-Eleven, Lawson, and FamilyMart for delicious, cheap meals like onigiri.",
      "Buy a Pasmo or Suica card for easy, discounted travel."
    ],
    packingList: [
      "Easy slip-off shoes (you will remove shoes frequently in temples/restaurants)",
      "Cash (many local eateries still do not accept credit cards)",
      "A small hand towel (many public restrooms do not have paper towels)",
      "A portable Wi-Fi or eSIM setup"
    ],
    baseLat: 35.6762,
    baseLng: 139.6503,
    intelligence: {
      overallScore: 95,
      weather: 82,
      crowds: 3, // Busy but organized
      safety: 99,
      walkability: 94,
      affordability: 70,
      food: 99,
      nightlife: 90,
      photography: 95,
      beach: 15,
      nature: 70,
      familyFriendly: 90,
      romantic: 80,
      adventure: 68,
      localExperience: 96,
      uvIndex: 6,
      sunsetQuality: 8.5,
      rainProbability: 30,
      oceanTemp: 19,
      airQualityIndex: 28,
      beachConditions: "None (Kamakura Coast 50 mins away)"
    },
    monthlyData: [
      { monthName: 'Jan', weatherScore: 55, temp: 5, rainfall: 40, humidity: 55, crowdLevel: 3, hotelPriceFactor: 0.8, flightPriceFactor: 0.85, airQuality: 'Good', sunsetQuality: 7, oceanTemp: 14, photoConditions: 'Ideal', highlights: ['New Year Shrines (Hatsumode)', 'Mount Fuji visible'], daylightHours: 9.8, explanation: "Cold and dry. Exceptional skies for photographing Mount Fuji from skyscrapers." },
      { monthName: 'Feb', weatherScore: 58, temp: 6, rainfall: 50, humidity: 52, crowdLevel: 3, hotelPriceFactor: 0.8, flightPriceFactor: 0.8, airQuality: 'Good', sunsetQuality: 7, oceanTemp: 13, photoConditions: 'Ideal', highlights: ['Plum Blossom festivals'], daylightHours: 10.8, explanation: "Late winter chill, quiet temple parks, plum blossoms blooming." },
      { monthName: 'Mar', weatherScore: 82, temp: 10, rainfall: 100, humidity: 62, crowdLevel: 8, hotelPriceFactor: 1.4, flightPriceFactor: 1.3, airQuality: 'Good', sunsetQuality: 8, oceanTemp: 14, photoConditions: 'Ideal', highlights: ['Cherry Blossom (Sakura) Season start'], daylightHours: 12, explanation: "Sakura starts to open. Very high hotel rates, but visual landscapes are outstanding." },
      { monthName: 'Apr', weatherScore: 94, temp: 15, rainfall: 120, humidity: 65, crowdLevel: 9, hotelPriceFactor: 1.5, flightPriceFactor: 1.4, airQuality: 'Good', sunsetQuality: 8.5, oceanTemp: 15, photoConditions: 'Ideal', highlights: ['Sakura peaks', 'Golden Week start'], daylightHours: 13, explanation: "Peak cherry blossom bloom. Crowded temples, but the absolute best season." },
      { monthName: 'May', weatherScore: 90, temp: 20, rainfall: 130, humidity: 68, crowdLevel: 6, hotelPriceFactor: 1.1, flightPriceFactor: 1.15, airQuality: 'Good', sunsetQuality: 8, oceanTemp: 17, photoConditions: 'Ideal', highlights: ['Sanja Matsuri (huge parade)', 'Spring gardens'], daylightHours: 14, explanation: "Comfortable temperatures, blooming parks, and reasonable hotel deals after Golden Week." },
      { monthName: 'Jun', weatherScore: 50, temp: 22, rainfall: 180, humidity: 78, crowdLevel: 4, hotelPriceFactor: 0.9, flightPriceFactor: 0.95, airQuality: 'Moderate', sunsetQuality: 6, oceanTemp: 19, photoConditions: 'Overcast', highlights: ['Rainy Season (Tsuyu)', 'Iris flowers'], daylightHours: 14.5, explanation: "Rainy season. Damp atmosphere, but hydrangea festivals are highly photogenic." },
      { monthName: 'Jul', weatherScore: 68, temp: 26, rainfall: 140, humidity: 82, crowdLevel: 7, hotelPriceFactor: 1.1, flightPriceFactor: 1.25, airQuality: 'Moderate', sunsetQuality: 8, oceanTemp: 22, photoConditions: 'Good', highlights: ['Sumida River Fireworks', 'Mount Fuji climbing opens'], daylightHours: 14.2, explanation: "Hot and humid. Fireworks festivals (matsuri) fill the streets with yukata dress." },
      { monthName: 'Aug', weatherScore: 65, temp: 28, rainfall: 150, humidity: 84, crowdLevel: 7, hotelPriceFactor: 1.15, flightPriceFactor: 1.3, airQuality: 'Moderate', sunsetQuality: 8, oceanTemp: 25, photoConditions: 'Good', highlights: ['Summer Sonic Music Festival', 'Bon Odori festivals'], daylightHours: 13.5, explanation: "Peak summer humidity, massive street dances, beaches are highly populated." },
      { monthName: 'Sep', weatherScore: 78, temp: 24, rainfall: 170, humidity: 76, crowdLevel: 5, hotelPriceFactor: 1.0, flightPriceFactor: 1.1, airQuality: 'Good', sunsetQuality: 7.5, oceanTemp: 24, photoConditions: 'Good', highlights: ['Sumo Grand Tournament', 'Autumn Equinox'], daylightHours: 12.5, explanation: "Typhoon risks, but temperatures drop. Sumo matches are highly exciting." },
      { monthName: 'Oct', weatherScore: 90, temp: 18, rainfall: 110, humidity: 66, crowdLevel: 6, hotelPriceFactor: 1.2, flightPriceFactor: 1.15, airQuality: 'Good', sunsetQuality: 8.5, oceanTemp: 21, photoConditions: 'Ideal', highlights: ['Autumn foliage (Koyo)', 'Halloween in Shibuya'], daylightHours: 11.2, explanation: "Superb cool weather. Maple leaves turning deep red. Excellent street photo settings." },
      { monthName: 'Nov', weatherScore: 85, temp: 12, rainfall: 70, humidity: 60, crowdLevel: 7, hotelPriceFactor: 1.25, flightPriceFactor: 1.2, airQuality: 'Good', sunsetQuality: 8, oceanTemp: 18, photoConditions: 'Ideal', highlights: ['Chrysanthemum shows', 'Winter illuminations begin'], daylightHours: 10, explanation: "Maple peak colors and gorgeous winter illuminations light up key corridors." },
      { monthName: 'Dec', weatherScore: 65, temp: 8, rainfall: 45, humidity: 56, crowdLevel: 5, hotelPriceFactor: 1.0, flightPriceFactor: 1.0, airQuality: 'Good', sunsetQuality: 7, oceanTemp: 16, photoConditions: 'Good', highlights: ['Winter lights', 'New Year\'s Eve countdowns'], daylightHours: 9.5, explanation: "Chilly but festive. Holiday lights and shrine countdowns are top features." }
    ],
    hiddenGems: [
      { name: "Todoroki Valley", category: "nature", description: "A deep green jungle ravine tucked inside Setagaya, complete with a flowing river and small wooden Shinto shrines.", whyUnique: "An actual forest trail hidden 20 minutes from Shibuya station.", photo: "https://images.unsplash.com/photo-1551632811-561730d1e4a6?w=600&auto=format&fit=crop&q=80", coordinates: { lat: 35.6074, lng: 139.6468 } },
      { name: "Nezu Museum Gardens", category: "viewpoint", description: "A gorgeous, secret traditional Japanese stroll garden attached to a museum of pre-modern Asian art.", whyUnique: "Quiet zen bamboo paths in busy Aoyama district.", photo: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=600&auto=format&fit=crop&q=80", coordinates: { lat: 35.6622, lng: 139.7187 } }
    ],
    flights: [
      { airline: "Japan Airlines", price: 1100, duration: "11h 15m", layovers: 0, departureTime: "12:15", arrivalTime: "15:30" },
      { airline: "ANA", price: 1050, duration: "11h 20m", layovers: 0, departureTime: "13:00", arrivalTime: "16:20" },
      { airline: "Zipair", price: 550, duration: "11h 30m", layovers: 0, departureTime: "10:30", arrivalTime: "14:00" }
    ],
    hotels: [
      {
        name: "Aman Tokyo",
        photo: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&auto=format&fit=crop&q=80",
        price: 1200,
        rating: 4.9,
        amenities: ["Sky Pool", "Luxury Spa", "AC"],
        distance: "0.2 miles from Tokyo Station",
        coordinates: { lat: 35.6848, lng: 139.7634 },
        category: "luxury"
      },
      {
        name: "Trunk Hotel Cat Street",
        photo: "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&auto=format&fit=crop&q=80",
        price: 380,
        rating: 4.6,
        amenities: ["Social Lounge", "Eco Design", "Bar"],
        distance: "0.4 miles from Shibuya Crossing",
        coordinates: { lat: 35.6644, lng: 139.7032 },
        category: "boutique"
      },
      {
        name: "Hotel Gracery Shinjuku",
        photo: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&auto=format&fit=crop&q=80",
        price: 190,
        rating: 4.5,
        amenities: ["Godzilla Terrace", "Free Wi-Fi"],
        distance: "0.3 miles from Shinjuku Station",
        coordinates: { lat: 35.6951, lng: 139.7022 },
        category: "family"
      }
    ],
    activities: {
      relaxing: [
        { name: "Stroll Shinjuku Gyoen National Garden", photo: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=600&auto=format&fit=crop&q=80", rating: 4.8, cost: 4, distance: "0.8 miles", timeNeeded: "2 hours", mapsLink: "https://maps.google.com/?q=Shinjuku+Gyoen", description: "Walk through distinct Japanese, French, and English formal landscapes.", coordinates: { lat: 35.6852, lng: 139.7101 } },
        { name: "Traditional Tea Ceremony in Hamarikyu", photo: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=600&auto=format&fit=crop&q=80", rating: 4.7, cost: 7, distance: "2.5 miles", timeNeeded: "1.5 hours", mapsLink: "https://maps.google.com/?q=Hamarikyu+Gardens", description: "Matcha in a floating wood teahouse.", coordinates: { lat: 35.6596, lng: 139.7634 } }
      ],
      tourist: [
        { name: "Shibuya Crossing & Hachiko Statue", photo: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=600&auto=format&fit=crop&q=80", rating: 4.6, cost: 0, distance: "2.1 miles", timeNeeded: "1 hour", mapsLink: "https://maps.google.com/?q=Shibuya+Crossing", description: "Cross the world's busiest pedestrian intersection.", coordinates: { lat: 35.6595, lng: 139.7006 } },
        { name: "Explore Historic Senso-ji Temple", photo: "https://images.unsplash.com/photo-1542931287-023b922fa89b?w=600&auto=format&fit=crop&q=80", rating: 4.7, cost: 0, distance: "3.2 miles", timeNeeded: "2 hours", mapsLink: "https://maps.google.com/?q=Sensoji+Temple", description: "Tokyo's oldest temple in historic Asakusa.", coordinates: { lat: 35.7148, lng: 139.7967 } }
      ],
      local: [
        { name: "Yanesen Old Town Cycle Tour", photo: "https://images.unsplash.com/photo-1528127269322-539801943592?w=600&auto=format&fit=crop&q=80", rating: 4.8, cost: 35, distance: "3.8 miles", timeNeeded: "3 hours", mapsLink: "https://maps.google.com/?q=Yanaka+Ginza+Tokyo", description: "Ride through old residential alleys.", coordinates: { lat: 35.7272, lng: 139.7681 } }
      ],
      gems: [
        { name: "Gotokuji Cat Temple", photo: "https://images.unsplash.com/photo-1596854407944-bf87f6fdd49e?w=600&auto=format&fit=crop&q=80", rating: 4.6, cost: 0, distance: "5.5 miles", timeNeeded: "1.5 hours", mapsLink: "https://maps.google.com/?q=Gotokuji+Temple", description: "Quiet temple filled with thousands of beckoning cats.", coordinates: { lat: 35.6483, lng: 139.6472 } }
      ],
      food: [
        { name: "Sushi Omakase at Toyosu Market", photo: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=600&auto=format&fit=crop&q=80", rating: 4.9, cost: 90, distance: "4.0 miles", timeNeeded: "2 hours", mapsLink: "https://maps.google.com/?q=Toyosu+Market", description: "Fresh seasonal raw fish sliced by a master.", coordinates: { lat: 35.6449, lng: 139.7852 } }
      ],
      shopping: [
        { name: "Anime & Tech Heaven in Akihabara", photo: "https://images.unsplash.com/photo-1563089145-599997674d42?w=600&auto=format&fit=crop&q=80", rating: 4.6, cost: 0, distance: "2.0 miles", timeNeeded: "3 hours", mapsLink: "https://maps.google.com/?q=Akihabara+Electric+Town", description: "Browse multi-story manga and retro game stalls.", coordinates: { lat: 35.6997, lng: 139.7715 } }
      ],
      nature: [
        { name: "Mount Takao Hiking Expedition", photo: "https://images.unsplash.com/photo-1551632811-561730d1e4a6?w=600&auto=format&fit=crop&q=80", rating: 4.7, cost: 10, distance: "25 miles", timeNeeded: "6 hours", mapsLink: "https://maps.google.com/?q=Mount+Takao", description: "Hike up scenic trails with views of Mount Fuji.", coordinates: { lat: 35.6251, lng: 139.2437 } }
      ],
      nightlife: [
        { name: "Micro-Bar Hop in Golden Gai", photo: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80", rating: 4.5, cost: 25, distance: "1.9 miles", timeNeeded: "3 hours", mapsLink: "https://maps.google.com/?q=Golden+Gai+Shinjuku", description: "Alleys containing over 200 tiny bars.", coordinates: { lat: 35.6939, lng: 139.7042 } }
      ],
      adventure: [
        { name: "Go-Kart Street Tour in Shibuya", photo: "https://images.unsplash.com/photo-1530541930197-ff16ac917b0e?w=600&auto=format&fit=crop&q=80", rating: 4.8, cost: 65, distance: "2.3 miles", timeNeeded: "2 hours", mapsLink: "https://maps.google.com/?q=Street+Kart+Shibuya", description: "Dress in onesies and drive karts through Tokyo.", coordinates: { lat: 35.6601, lng: 139.7001 } }
      ]
    },
    events: [
      { name: "Sumida River Fireworks Festival", category: "Festival", date: "Jul 25, 2026", time: "19:00", price: 0, location: "Sumida River Banks", coordinates: { lat: 35.7121, lng: 139.8012 } },
      { name: "Sanja Matsuri Shrine Parade", category: "Festival", date: "May 17, 2026", time: "09:00", price: 0, location: "Asakusa District", coordinates: { lat: 35.7148, lng: 139.7967 } }
    ],
    pulse: {
      currentPopularity: 95,
      trendingDirection: 'up',
      trendingValue: 12.3,
      estimatedCrowds: "Moderate",
      currentWeather: "16°C, Light wind",
      currentHotelAvg: 380,
      currentFlightAvg: 1050,
      eventsThisWeek: ["Akihabara Tech Expo", "Gotokuji Cat Ceremony"],
      bestPhotoConditions: "Crisp blue morning light. Best sunset from Shibuya Sky around 6:15 PM.",
      overallAiRec: "Highly trending. Autumn (Oct-Nov) is particularly excellent due to dry temperatures and gorgeous maple foliage.",
      weeklyTrendHistory: {
        weeks: ["Wk 1", "Wk 2", "Wk 3", "Wk 4", "Wk 5", "Wk 6"],
        crowds: [70, 75, 78, 80, 88, 95],
        hotelPrices: [320, 340, 360, 380, 390, 380],
        flightPrices: [900, 950, 980, 1020, 1080, 1050]
      }
    },
    photography: {
      photographyScore: 95,
      goldenHourQuality: 92,
      sunriseQuality: 88,
      sunsetQuality: 94,
      scenicDiversity: 92,
      mostPhotographedAreas: ["Shibuya Crossing", "Sensō-ji Kaminarimon Gate", "Tokyo Skytree"],
      photoHeatmap: [
        { name: "Shibuya Crossing", lat: 35.6595, lng: 139.7006, intensity: 99 },
        { name: "Sensō-ji", lat: 35.7148, lng: 139.7967, intensity: 90 },
        { name: "Shinjuku Gyoen", lat: 35.6852, lng: 139.7101, intensity: 85 }
      ]
    },
    travelConnectScore: {
      overall: 95,
      weather: 82,
      budget: 70,
      photography: 95,
      food: 99,
      adventure: 68,
      relaxation: 65,
      family: 90,
      romance: 80,
      safety: 99,
      nightlife: 90,
      walkability: 94,
      recommendation: "Tokyo scores 95/100 because of its exceptional 99/100 safety index, unmatched 99/100 culinary ratings, and highly reliable transit."
    }
  },
  maui: {
    city: "Maui",
    country: "United States",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80",
    tagline: "Tropical paradise and dramatic volcanic craters.",
    description: "Maui is an island in the Central Pacific, part of the Hawaiian archipelago. Sprawling Haleakala National Park encompasses the island’s highest peak, volcanic Haleakala, plus the pools and waterfalls of Oheo Gulch.",
    weather: "Warm and tropical year-round (22-30°C). Trade winds keep humidity low. Winter is the rainy season on windward sides but peak whale-watching season.",
    bestTimeToVisit: "April to May and September to November, when tourist crowds are lighter and rates are cheaper.",
    safetyTips: [
      "Never turn your back on the ocean; look out for rogue waves.",
      "Apply reef-safe sunscreen (Hawaiian state law) to protect delicate corals.",
      "Stay on marked trails during hikes; volcanic rock can crumble."
    ],
    localCustoms: [
      "Respect the land (Aina) and local marine wildlife (Honu).",
      "Drive with Aloha spirit: don't honk, let others merge.",
      "Say 'Aloha' for greeting and 'Mahalo' for gratitude."
    ],
    moneySavingTips: [
      "Rent a car in advance; it's essential.",
      "Buy fresh fruit, poke, and Hawaiian snacks at local food trucks.",
      "Snorkel at public beaches like Ka'anapali instead of paid boat tours."
    ],
    packingList: [
      "Reef-safe sunscreen (mineral-based)",
      "Rashguard and snorkeling gear",
      "Sturdy hiking sandals/shoes",
      "Warm sweater (Haleakala summit gets freezing)"
    ],
    baseLat: 20.7984,
    baseLng: -156.3319,
    intelligence: {
      overallScore: 94,
      weather: 95,
      crowds: 6,
      safety: 90,
      walkability: 45, // Car required
      affordability: 52, // Expensive
      food: 88,
      nightlife: 60, // Low key
      photography: 99,
      beach: 99,
      nature: 98,
      familyFriendly: 94,
      romantic: 98,
      adventure: 92,
      localExperience: 84,
      uvIndex: 9,
      sunsetQuality: 9.8,
      rainProbability: 15,
      oceanTemp: 26,
      airQualityIndex: 12,
      beachConditions: "Excellent (Warm water, gentle trade winds)"
    },
    monthlyData: [
      { monthName: 'Jan', weatherScore: 82, temp: 24, rainfall: 75, humidity: 70, crowdLevel: 7, hotelPriceFactor: 1.3, flightPriceFactor: 1.2, airQuality: 'Good', sunsetQuality: 9, oceanTemp: 24, photoConditions: 'Ideal', highlights: ['Whale watching peaks'], daylightHours: 11, explanation: "Excellent whale-watching. Warm waters, though rain is frequent on windward shores." },
      { monthName: 'Feb', weatherScore: 84, temp: 24, rainfall: 68, humidity: 68, crowdLevel: 8, hotelPriceFactor: 1.35, flightPriceFactor: 1.25, airQuality: 'Good', sunsetQuality: 9, oceanTemp: 23, photoConditions: 'Ideal', highlights: ['Maui Whale Festival'], daylightHours: 11.5, explanation: "High season pricing. Whale counts peak, and sunset conditions are optimal." },
      { monthName: 'Mar', weatherScore: 86, temp: 25, rainfall: 62, humidity: 67, crowdLevel: 7, hotelPriceFactor: 1.2, flightPriceFactor: 1.15, airQuality: 'Good', sunsetQuality: 8.5, oceanTemp: 24, photoConditions: 'Ideal', highlights: ['Spring Break crowds'], daylightHours: 12, explanation: "Moderate weather, slight rainfall. Busy spring break weeks." },
      { monthName: 'Apr', weatherScore: 95, temp: 26, rainfall: 38, humidity: 65, crowdLevel: 5, hotelPriceFactor: 0.95, flightPriceFactor: 0.9, airQuality: 'Good', sunsetQuality: 9, oceanTemp: 24.5, photoConditions: 'Ideal', highlights: ['Excellent ocean clarity', 'Fewer crowds'], daylightHours: 12.8, explanation: "Late April receives the highest score. Crowds are low, weather is dry, and rates are 20% cheaper." },
      { monthName: 'May', weatherScore: 98, temp: 27, rainfall: 25, humidity: 64, crowdLevel: 5, hotelPriceFactor: 0.9, flightPriceFactor: 0.85, airQuality: 'Good', sunsetQuality: 9.5, oceanTemp: 25.5, photoConditions: 'Ideal', highlights: ['Maui Brewers Festival'], daylightHours: 13.2, explanation: "Sensational weather. Almost zero rainfall, warm ocean breezes, very affordable." },
      { monthName: 'Jun', weatherScore: 92, temp: 28, rainfall: 12, humidity: 65, crowdLevel: 8, hotelPriceFactor: 1.25, flightPriceFactor: 1.15, airQuality: 'Good', sunsetQuality: 9.5, oceanTemp: 26, photoConditions: 'Ideal', highlights: ['Kapalua Wine & Food'], daylightHours: 13.5, explanation: "Sunny summer heat. High crowds but perfect ocean snorkeling clarity." },
      { monthName: 'Jul', weatherScore: 90, temp: 29, rainfall: 14, humidity: 66, crowdLevel: 9, hotelPriceFactor: 1.4, flightPriceFactor: 1.3, airQuality: 'Good', sunsetQuality: 9.5, oceanTemp: 26.5, photoConditions: 'Ideal', highlights: ['Maui Film Festival'], daylightHours: 13.4, explanation: "Busy family travel season. High hotel rates, clear blue ocean settings." },
      { monthName: 'Aug', weatherScore: 88, temp: 30, rainfall: 18, humidity: 68, crowdLevel: 8, hotelPriceFactor: 1.3, flightPriceFactor: 1.25, airQuality: 'Good', sunsetQuality: 9.5, oceanTemp: 27, photoConditions: 'Ideal', highlights: ['Snorkeling peaks'], daylightHours: 13, explanation: "Warmest ocean temperatures. Perfect for swimming and diving." },
      { monthName: 'Sep', weatherScore: 95, temp: 29, rainfall: 22, humidity: 67, crowdLevel: 5, hotelPriceFactor: 0.9, flightPriceFactor: 0.85, airQuality: 'Good', sunsetQuality: 9, oceanTemp: 27, photoConditions: 'Ideal', highlights: ['Shoulder season savings'], daylightHours: 12.2, explanation: "Excellent pricing, warm waters, low crowd count. Outstanding time to visit." },
      { monthName: 'Oct', weatherScore: 92, temp: 28, rainfall: 35, humidity: 69, crowdLevel: 5, hotelPriceFactor: 0.95, flightPriceFactor: 0.9, airQuality: 'Good', sunsetQuality: 8.5, oceanTemp: 26.5, photoConditions: 'Ideal', highlights: ['Maui County Fair'], daylightHours: 11.8, explanation: "Comfortable tropical conditions. Light crowds before holidays." },
      { monthName: 'Nov', weatherScore: 86, temp: 26, rainfall: 60, humidity: 72, crowdLevel: 6, hotelPriceFactor: 1.1, flightPriceFactor: 1.15, airQuality: 'Good', sunsetQuality: 8.5, oceanTemp: 25.5, photoConditions: 'Good', highlights: ['Thanksgiving crowds'], daylightHours: 11.2, explanation: "Increased rainfall on East shores, but pleasant and festive around Wailea." },
      { monthName: 'Dec', weatherScore: 80, temp: 25, rainfall: 82, humidity: 73, crowdLevel: 9, hotelPriceFactor: 1.5, flightPriceFactor: 1.4, airQuality: 'Good', sunsetQuality: 9, oceanTemp: 24.5, photoConditions: 'Good', highlights: ['Holiday season travel peak'], daylightHours: 10.9, explanation: "Peak winter holiday pricing. Whale watches begin, but flights are expensive." }
    ],
    hiddenGems: [
      { name: "Honolua Bay Forest", category: "nature", description: "A moss-draped canopy forest route that guides you into a marine reserve with crystalline snorkeling waters.", whyUnique: "Feels like an enchanted fairy garden meeting the deep ocean.", photo: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=600&auto=format&fit=crop&q=80", coordinates: { lat: 21.0142, lng: -156.6384 } },
      { name: "Waioka Pond (Venus Pool)", category: "beach", description: "A secret, deep volcanic saltwater swimming pool carved into Hana's jagged rocky shoreline.", whyUnique: "Cliff jumping pool fed by freshwater streams, completely hidden from roads.", photo: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&auto=format&fit=crop&q=80", coordinates: { lat: 20.6722, lng: -155.9922 } }
    ],
    flights: [
      { airline: "Hawaiian Airlines", price: 420, duration: "5h 15m", layovers: 0, departureTime: "09:00", arrivalTime: "11:15" },
      { airline: "Alaska Airlines", price: 380, duration: "5h 30m", layovers: 0, departureTime: "10:15", arrivalTime: "12:45" },
      { airline: "United Airlines", price: 490, duration: "7h 45m", layovers: 1, departureTime: "06:30", arrivalTime: "11:15" }
    ],
    hotels: [
      {
        name: "Four Seasons Resort Maui at Wailea",
        photo: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&auto=format&fit=crop&q=80",
        price: 1100,
        rating: 4.9,
        amenities: ["Oceanfront Pool", "Luxury Cabanas", "Golf Course"],
        distance: "Beachfront Wailea",
        coordinates: { lat: 20.6811, lng: -156.4418 },
        category: "resort"
      },
      {
        name: "Hotel Wailea (Adults Only)",
        photo: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&auto=format&fit=crop&q=80",
        price: 780,
        rating: 4.8,
        amenities: ["Adults Only", "Private Balconies", "Infinity Pool"],
        distance: "1.2 miles from Wailea Beach",
        coordinates: { lat: 20.6905, lng: -156.4322 },
        category: "adults-only"
      },
      {
        name: "Maui Coast Hotel",
        photo: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&auto=format&fit=crop&q=80",
        price: 280,
        rating: 4.5,
        amenities: ["Outdoor Pool", "Bicycle Rentals"],
        distance: "0.1 miles from Kamaole Beach I",
        coordinates: { lat: 20.7348, lng: -156.4561 },
        category: "family"
      }
    ],
    activities: {
      relaxing: [
        { name: "Lounge on Ka'anapali Beach", photo: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&auto=format&fit=crop&q=80", rating: 4.8, cost: 0, distance: "0.1 miles", timeNeeded: "3 hours", mapsLink: "https://maps.google.com/?q=Kaanapali+Beach", description: "Relax on three miles of pristine white sand.", coordinates: { lat: 20.9272, lng: -156.6964 } },
        { name: "Sunset Catamaran Sail & Cocktails", photo: "https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=600&auto=format&fit=crop&q=80", rating: 4.7, cost: 89, distance: "1.5 miles", timeNeeded: "2 hours", mapsLink: "https://maps.google.com/?q=Maalaea+Harbor", description: "Sail along the scenic Pali coastline.", coordinates: { lat: 20.7903, lng: -156.5117 } }
      ],
      tourist: [
        { name: "Drive the Scenic Road to Hana", photo: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=600&auto=format&fit=crop&q=80", rating: 4.8, cost: 0, distance: "Starts in Kahului", timeNeeded: "8-10 hours", mapsLink: "https://maps.google.com/?q=Road+to+Hana", description: "Navigate curves and single-lane bridges, exploring forests.", coordinates: { lat: 20.7575, lng: -155.9884 } },
        { name: "Haleakala Crater Sunrise", photo: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80", rating: 4.9, cost: 30, distance: "32 miles", timeNeeded: "4 hours", mapsLink: "https://maps.google.com/?q=Haleakala+Summit", description: "Stand 10,023 feet above sea level to watch the sunrise.", coordinates: { lat: 20.7104, lng: -156.2534 } }
      ],
      local: [
        { name: "Browse Makawao paniolo Cowboy Town", photo: "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop&q=80", rating: 4.5, cost: 0, distance: "12 miles", timeNeeded: "2 hours", mapsLink: "https://maps.google.com/?q=Makawao+Maui", description: "Explore the historic Upcountry cowboy town.", coordinates: { lat: 20.8522, lng: -156.3218 } }
      ],
      gems: [
        { name: "Snorkel Honolua Bay Sanctuary", photo: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=600&auto=format&fit=crop&q=80", rating: 4.8, cost: 0, distance: "14 miles", timeNeeded: "3 hours", mapsLink: "https://maps.google.com/?q=Honolua+Bay", description: "Snorkel in a marine reserve filled with turtles.", coordinates: { lat: 21.0142, lng: -156.6384 } }
      ],
      food: [
        { name: "Feast at Lele Traditional Luau", photo: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&auto=format&fit=crop&q=80", rating: 4.8, cost: 165, distance: "10 miles", timeNeeded: "3.5 hours", mapsLink: "https://maps.google.com/?q=Feast+at+Lele", description: "Beachside Polynesian dinner theater.", coordinates: { lat: 20.8696, lng: -156.6778 } }
      ],
      shopping: [
        { name: "Stroll Front Street Lahaina Markets", photo: "https://images.unsplash.com/photo-1481437156560-3205a6a55735?w=600&auto=format&fit=crop&q=80", rating: 4.5, cost: 0, distance: "10 miles", timeNeeded: "2 hours", mapsLink: "https://maps.google.com/?q=Front+Street+Lahaina", description: "Walk under the massive historic Banyan Tree.", coordinates: { lat: 20.8718, lng: -156.6781 } }
      ],
      nature: [
        { name: "Snorkel Tour to Molokini Crater", photo: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=600&auto=format&fit=crop&q=80", rating: 4.7, cost: 120, distance: "Boat ride from Maalaea", timeNeeded: "5 hours", mapsLink: "https://maps.google.com/?q=Molokini+Crater", description: "Snorkel in a semi-submerged crescent volcanic crater.", coordinates: { lat: 20.6318, lng: -156.4952 } }
      ],
      nightlife: [
        { name: "Local Brews at Maui Brewing Co", photo: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80", rating: 4.6, cost: 15, distance: "3 miles", timeNeeded: "2 hours", mapsLink: "https://maps.google.com/?q=Maui+Brewing+Co+Kihei", description: "Enjoy locally brewed Pineapple Mana Wheat beer.", coordinates: { lat: 20.7381, lng: -156.4384 } }
      ],
      adventure: [
        { name: "Helicopter Flight over Valleys", photo: "https://images.unsplash.com/photo-1530541930197-ff16ac917b0e?w=600&auto=format&fit=crop&q=80", rating: 4.9, cost: 240, distance: "Starts at Kahului Airport", timeNeeded: "1.5 hours", mapsLink: "https://maps.google.com/?q=Kahului+Airport+Maui", description: "Soar past deep green valley ridges and waterfalls.", coordinates: { lat: 20.8986, lng: -156.4305 } }
      ]
    },
    events: [
      { name: "Maui Film Festival at Wailea", category: "Festival", date: "Jul 02, 2026", time: "20:00", price: 35, location: "Wailea Outdoor Amphitheater", coordinates: { lat: 20.6891, lng: -156.4398 } },
      { name: "Kapalua Wine & Food Festival", category: "Food", date: "Jun 11, 2026", time: "18:00", price: 120, location: "Ritz-Carlton Kapalua", coordinates: { lat: 21.0022, lng: -156.6565 } }
    ],
    pulse: {
      currentPopularity: 89,
      trendingDirection: 'stable',
      trendingValue: 2.1,
      estimatedCrowds: "Moderate",
      currentWeather: "27°C, Sun & breeze",
      currentHotelAvg: 650,
      currentFlightAvg: 480,
      eventsThisWeek: ["Wailea Luau Night", "Kapalua Golf Championships"],
      bestPhotoConditions: "Exceptional transparency around Honolua Bay. Volcanic crater sunset peaks at 6:45 PM.",
      overallAiRec: "Stable popularity. Early summer (May-Jun) offers the best combination of warm water and lower pricing.",
      weeklyTrendHistory: {
        weeks: ["Wk 1", "Wk 2", "Wk 3", "Wk 4", "Wk 5", "Wk 6"],
        crowds: [62, 65, 70, 78, 85, 89],
        hotelPrices: [580, 600, 620, 650, 670, 650],
        flightPrices: [420, 440, 450, 480, 510, 480]
      }
    },
    photography: {
      photographyScore: 99,
      goldenHourQuality: 99,
      sunriseQuality: 98,
      sunsetQuality: 99,
      scenicDiversity: 96,
      mostPhotographedAreas: ["Road to Hana Waterfalls", "Haleakala Volcanic Rim", "Wailea Sunset Shorelines"],
      photoHeatmap: [
        { name: "Haleakala Summit", lat: 20.7104, lng: -156.2534, intensity: 98 },
        { name: "Molokini Crater", lat: 20.6318, lng: -156.4952, intensity: 92 },
        { name: "Honolua Bay", lat: 21.0142, lng: -156.6384, intensity: 90 }
      ]
    },
    travelConnectScore: {
      overall: 94,
      weather: 95,
      budget: 52,
      photography: 99,
      food: 88,
      adventure: 92,
      relaxation: 98,
      family: 94,
      romance: 98,
      safety: 90,
      nightlife: 60,
      walkability: 45,
      recommendation: "Maui scores 94/100 because of its world-class 99/100 beaches, exceptional 99/100 photography score, and highly tranquil atmosphere."
    }
  }
};

// Global templates for dynamic destination mappings (V2 defaults)
export const fallbackIntelligence: DestinationIntelligence = {
  overallScore: 85,
  weather: 80,
  crowds: 5,
  safety: 85,
  walkability: 75,
  affordability: 75,
  food: 80,
  nightlife: 70,
  photography: 85,
  beach: 50,
  nature: 80,
  familyFriendly: 80,
  romantic: 80,
  adventure: 75,
  localExperience: 80,
  uvIndex: 5,
  sunsetQuality: 8,
  rainProbability: 20,
  oceanTemp: 20,
  airQualityIndex: 45,
  beachConditions: "Calm waves"
};

export const fallbackMonthlyData = (cityName: string): MonthIntelligence[] => monthsList.map((m, idx) => ({
  monthName: m,
  weatherScore: 70 + Math.sin(idx) * 15,
  temp: 15 + Math.sin(idx) * 10,
  rainfall: 50 + Math.cos(idx) * 30,
  humidity: 60 + Math.sin(idx) * 10,
  crowdLevel: 5 + Math.round(Math.sin(idx) * 3),
  hotelPriceFactor: 1.0 + Math.sin(idx) * 0.2,
  flightPriceFactor: 1.0 + Math.cos(idx) * 0.15,
  airQuality: 'Good',
  sunsetQuality: 7,
  oceanTemp: 18 + Math.sin(idx) * 4,
  photoConditions: 'Good',
  highlights: [`Season in ${cityName}`],
  daylightHours: 12,
  explanation: "Standard seasonal weather with moderate crowd densities."
}));

export const fallbackHiddenGems = (cityName: string): HiddenGem[] => [
  { name: `The Secret Gardens of ${cityName}`, category: 'viewpoint', description: `A beautiful secret botanical garden hidden behind old historical walls in the city center.`, whyUnique: "Secluded sanctuary completely missed by crowds.", photo: "https://images.unsplash.com/photo-1549880338-65ddcdfd017b?w=600&auto=format&fit=crop&q=80", coordinates: { lat: 40.7118, lng: -74.0082 } },
  { name: "La Taverna Local", category: 'restaurant', description: "A multi-generational family-owned restaurant serving traditional recipes in a cozy alleyway.", whyUnique: "Menu written by hand in local dialect; outstanding taste.", photo: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&auto=format&fit=crop&q=80", coordinates: { lat: 40.7155, lng: -74.0012 } }
];
