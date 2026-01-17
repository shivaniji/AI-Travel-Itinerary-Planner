
export interface TripDetails {
  origin: string;
  destination: string;
  startDate: string;
  endDate: string;
  interests: string;
  flightBudget: string;
  totalBudget: string;
  duration: string;
}

export enum ActivityType {
    FOOD = 'FOOD',
    ART = 'ART',
    HISTORY = 'HISTORY',
    SHOPPING = 'SHOPPING',
    NATURE = 'NATURE',
    SIGHTSEEING = 'SIGHTSEEING',
    LEISURE = 'LEISURE',
    TRAVEL = 'TRAVEL',
    ACCOMMODATION = 'ACCOMMODATION',
}

export interface Activity {
  time: string;
  description: string;
  type: ActivityType;
}

export interface DailyPlan {
  day: number;
  title: string;
  activities: Activity[];
}

export interface Itinerary {
  tripTitle: string;
  dailyPlans: DailyPlan[];
}

// Types for flight details
export enum SeatAvailability {
    AVAILABLE = 'AVAILABLE',
    LIMITED = 'LIMITED',
    SOLD_OUT = 'SOLD_OUT',
}

export interface FlightOption {
    airline: string;
    flightNumber: string;
    departureTime: string;
    arrivalTime: string;
    duration: string;
    stops: number;
    priceInr: number;
    seatStatus: SeatAvailability;
}

export interface FlightDetails {
    status: 'AVAILABLE' | 'NOT_AVAILABLE';
    options: FlightOption[];
}

// New types for weather forecast
export enum WeatherCondition {
    SUNNY = 'SUNNY',
    CLOUDY = 'CLOUDY',
    RAINY = 'RAINY',
    PARTLY_CLOUDY = 'PARTLY_CLOUDY',
    WINDY = 'WINDY',
    SNOWY = 'SNOWY',
}

export interface DailyWeather {
    date: string;
    dayOfWeek: string;
    highTempCelsius: number;
    lowTempCelsius: number;
    condition: WeatherCondition;
    description: string;
}

export interface WeatherForecast {
    daily: DailyWeather[];
}
