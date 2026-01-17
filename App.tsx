
import React, { useState } from 'react';
import { TripDetails, Itinerary, FlightDetails, FlightOption, WeatherForecast } from './types';
import ItineraryForm from './components/ItineraryForm';
import ItineraryDisplay from './components/ItineraryDisplay';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorMessage from './components/ErrorMessage';
import { generateItinerary, checkFlightAvailability, getWeatherForecast } from './services/geminiService';
import { GlobeAltIcon } from './components/Icons';
import FlightDetailsDisplay from './components/FlightDetailsDisplay';
import WeatherForecastDisplay from './components/WeatherForecastDisplay';
import PriceAlert from './components/PriceAlert';

const CONVERSION_RATE_USD_TO_INR = 83;

export default function App() {
  const [tripDetails, setTripDetails] = useState<TripDetails>({
    origin: 'Delhi',
    destination: 'Dubai',
    startDate: '2025-03-10',
    endDate: '2025-03-15',
    interests: 'Luxury Shopping, Modern Architecture, Desert Safari, Fine Dining',
    flightBudget: '700',
    totalBudget: '3000',
    duration: '6',
  });
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // State for flight check
  const [flightDetails, setFlightDetails] = useState<FlightDetails | null>(null);
  const [isCheckingFlights, setIsCheckingFlights] = useState<boolean>(false);
  const [flightError, setFlightError] = useState<string | null>(null);
  const [selectedFlight, setSelectedFlight] = useState<FlightOption | null>(null);
  const [priceAlert, setPriceAlert] = useState<string | null>(null);
  
  // State for weather check
  const [weatherForecast, setWeatherForecast] = useState<WeatherForecast | null>(null);
  const [isCheckingWeather, setIsCheckingWeather] = useState<boolean>(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);


  const handleGenerateItinerary = async (details: TripDetails) => {
    setIsLoading(true);
    setError(null);
    setItinerary(null);
    try {
      const generatedItinerary = await generateItinerary(details, selectedFlight, weatherForecast);
      setItinerary(generatedItinerary);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckFlightAvailability = async (details: TripDetails) => {
    setIsCheckingFlights(true);
    setFlightError(null);
    setFlightDetails(null); // Clear previous results
    setSelectedFlight(null); // Clear previous selection
    setPriceAlert(null); // Clear previous price alert
    try {
        const result = await checkFlightAvailability(details.origin, details.destination, details.startDate);
        setFlightDetails(result);

        // Price check logic
        if (result.status === 'AVAILABLE' && result.options.length > 0) {
            const minPrice = Math.min(...result.options.map(o => o.priceInr));
            const userBudgetInr = parseFloat(details.flightBudget) * CONVERSION_RATE_USD_TO_INR;
            if (minPrice > userBudgetInr) {
                setPriceAlert(`Flights found are above your budget of ₹${userBudgetInr.toLocaleString('en-IN')}. The cheapest option starts at ₹${minPrice.toLocaleString('en-IN')}.`);
            }
        }

    } catch (err) {
        setFlightError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
        setIsCheckingFlights(false);
    }
  };

  const handleCheckWeather = async (details: TripDetails) => {
    setIsCheckingWeather(true);
    setWeatherError(null);
    setWeatherForecast(null);
    try {
        const result = await getWeatherForecast(details.destination, details.startDate, details.endDate);
        setWeatherForecast(result);
    } catch (err) {
        setWeatherError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
        setIsCheckingWeather(false);
    }
  };

  const handleSelectFlight = (flight: FlightOption) => {
    setSelectedFlight(flight);
  };


  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans">
      <header className="bg-white shadow-md">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <GlobeAltIcon className="h-8 w-8 text-blue-500" />
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
              AI Travel Itinerary Planner
            </h1>
          </div>
        </div>
      </header>
      
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Left Column (Inputs) */}
          <div className="lg:col-span-2">
            <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg sticky top-8">
              <h2 className="text-xl font-semibold text-gray-700 mb-1">Plan Your Next Adventure</h2>
              <p className="text-gray-500 mb-6">Fill in your travel details and let our AI craft the perfect trip for you.</p>
              <ItineraryForm
                initialDetails={tripDetails}
                onGenerate={handleGenerateItinerary}
                isLoading={isLoading}
                onCheckFlights={handleCheckFlightAvailability}
                isCheckingFlights={isCheckingFlights}
                onCheckWeather={handleCheckWeather}
                isCheckingWeather={isCheckingWeather}
                selectedFlight={selectedFlight}
              />
            </div>
          </div>
          
          {/* Right Column (Results) */}
          <div className="lg:col-span-3 space-y-8">
            {isCheckingWeather && <LoadingSpinner message="Fetching weather forecast..." />}
            {weatherError && <ErrorMessage message={weatherError} />}
            {weatherForecast && <WeatherForecastDisplay forecast={weatherForecast} />}

            {isCheckingFlights && <LoadingSpinner message="Checking flight availability..." />}
            {priceAlert && !isCheckingFlights && <PriceAlert message={priceAlert} />}
            {flightError && <ErrorMessage message={flightError} />}
            {flightDetails && (
              <FlightDetailsDisplay 
                details={flightDetails}
                onSelectFlight={handleSelectFlight}
                selectedFlight={selectedFlight}
              />
            )}

            {isLoading && <LoadingSpinner />}
            {error && <ErrorMessage message={error} />}
            {itinerary && <ItineraryDisplay itinerary={itinerary} />}
          </div>
        </div>
      </main>

       <footer className="text-center py-6 text-sm text-gray-500">
          <p>Powered by AI. Your dream vacation is just a click away.</p>
      </footer>
    </div>
  );
}
