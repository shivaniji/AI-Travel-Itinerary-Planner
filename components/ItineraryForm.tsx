
import React, { useState, FormEvent, useEffect } from 'react';
import { TripDetails, FlightOption } from '../types';

interface ItineraryFormProps {
  initialDetails: TripDetails;
  onGenerate: (details: TripDetails) => void;
  isLoading: boolean;
  onCheckFlights: (details: TripDetails) => void;
  isCheckingFlights: boolean;
  onCheckWeather: (details: TripDetails) => void;
  isCheckingWeather: boolean;
  selectedFlight: FlightOption | null;
}

const CONVERSION_RATE_USD_TO_INR = 83;

const ItineraryForm: React.FC<ItineraryFormProps> = ({ 
    initialDetails, 
    onGenerate, 
    isLoading,
    onCheckFlights,
    isCheckingFlights,
    onCheckWeather,
    isCheckingWeather,
    selectedFlight
}) => {
  const [details, setDetails] = useState<TripDetails>(initialDetails);
  const [flightPriceInr, setFlightPriceInr] = useState<string>('');
  const [totalBudgetInr, setTotalBudgetInr] = useState<string>('');
  
  useEffect(() => {
    if (details.startDate && details.endDate) {
      const start = new Date(details.startDate);
      const end = new Date(details.endDate);
      if (end >= start) {
        const diffTime = Math.abs(end.getTime() - start.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
        setDetails(prev => ({ ...prev, duration: diffDays.toString() }));
      } else {
        setDetails(prev => ({...prev, duration: '0'}));
      }
    }
  }, [details.startDate, details.endDate]);
  
  useEffect(() => {
    const initialUsd = parseFloat(initialDetails.flightBudget) || 0;
    if (initialUsd > 0) {
      setFlightPriceInr((initialUsd * CONVERSION_RATE_USD_TO_INR).toFixed(0));
    }
  }, [initialDetails.flightBudget]);

  useEffect(() => {
    const initialUsd = parseFloat(initialDetails.totalBudget) || 0;
    if (initialUsd > 0) {
      setTotalBudgetInr((initialUsd * CONVERSION_RATE_USD_TO_INR).toFixed(0));
    }
  }, [initialDetails.totalBudget]);

  useEffect(() => {
    if (selectedFlight) {
        const priceInrStr = selectedFlight.priceInr.toString();
        setFlightPriceInr(priceInrStr);
        const usdValue = (selectedFlight.priceInr || 0) / CONVERSION_RATE_USD_TO_INR;
        setDetails(prev => ({ ...prev, flightBudget: usdValue > 0 ? usdValue.toFixed(2) : '' }));
    }
  }, [selectedFlight]);


  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setDetails(prevDetails => ({
      ...prevDetails,
      [name]: value,
    }));
  };

  const handleFlightPriceInrChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inrValue = e.target.value;
    setFlightPriceInr(inrValue);

    const usdValue = (parseFloat(inrValue) || 0) / CONVERSION_RATE_USD_TO_INR;
    setDetails(prev => ({ ...prev, flightBudget: usdValue > 0 ? usdValue.toFixed(2) : '' }));
  };

  const handleTotalBudgetInrChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inrValue = e.target.value;
    setTotalBudgetInr(inrValue);
    const usdValue = (parseFloat(inrValue) || 0) / CONVERSION_RATE_USD_TO_INR;
    setDetails(prev => ({ ...prev, totalBudget: usdValue > 0 ? usdValue.toFixed(2) : '' }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onGenerate(details);
  };

  const handleCheckFlightsClick = () => {
      onCheckFlights(details);
  }

  const handleCheckWeatherClick = () => {
      onCheckWeather(details);
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
      {/* Origin */}
       <div>
        <label htmlFor="origin" className="block text-sm font-medium text-gray-700">Origin</label>
        <input
          type="text"
          name="origin"
          id="origin"
          value={details.origin}
          onChange={handleChange}
          className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
          placeholder="e.g., Delhi"
          required
        />
      </div>

      {/* Destination */}
      <div>
        <label htmlFor="destination" className="block text-sm font-medium text-gray-700">Destination</label>
        <input
          type="text"
          name="destination"
          id="destination"
          value={details.destination}
          onChange={handleChange}
          className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
          placeholder="e.g., Dubai"
          required
        />
      </div>

      {/* Start Date */}
      <div>
        <label htmlFor="startDate" className="block text-sm font-medium text-gray-700">Start Date</label>
        <input
          type="date"
          name="startDate"
          id="startDate"
          value={details.startDate}
          onChange={handleChange}
          className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
          required
        />
      </div>
      
      {/* End Date */}
      <div>
        <label htmlFor="endDate" className="block text-sm font-medium text-gray-700">End Date</label>
        <input
          type="date"
          name="endDate"
          id="endDate"
          value={details.endDate}
          onChange={handleChange}
          className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
          required
        />
      </div>
      
      {/* Flight Price (INR) */}
      <div>
        <label htmlFor="flightPriceInr" className="block text-sm font-medium text-gray-700">Flight Price (INR)</label>
        <div className="mt-1 relative rounded-md shadow-sm">
            <div className="pointer-events-none absolute inset-y-0 left-0 pl-3 flex items-center">
                <span className="text-gray-500 sm:text-sm">₹</span>
            </div>
            <input
                type="number"
                name="flightPriceInr"
                id="flightPriceInr"
                value={flightPriceInr}
                onChange={handleFlightPriceInrChange}
                className="block w-full rounded-md border-gray-300 pl-7 pr-3 focus:border-blue-500 focus:ring-blue-500 sm:text-sm py-2"
                placeholder="58100"
                required
            />
        </div>
      </div>

      {/* Total Budget (INR) */}
      <div>
        <label htmlFor="totalBudgetInr" className="block text-sm font-medium text-gray-700">Total Budget (INR)</label>
        <div className="mt-1 relative rounded-md shadow-sm">
            <div className="pointer-events-none absolute inset-y-0 left-0 pl-3 flex items-center">
                <span className="text-gray-500 sm:text-sm">₹</span>
            </div>
            <input
                type="number"
                name="totalBudgetInr"
                id="totalBudgetInr"
                value={totalBudgetInr}
                onChange={handleTotalBudgetInrChange}
                className="block w-full rounded-md border-gray-300 pl-7 pr-3 focus:border-blue-500 focus:ring-blue-500 sm:text-sm py-2"
                placeholder="250000"
                required
            />
        </div>
      </div>
      
      {/* Duration (Read-only) */}
      <div className="md:col-span-2">
        <label htmlFor="duration" className="block text-sm font-medium text-gray-700">Trip Duration (days)</label>
        <input
          type="text"
          name="duration"
          id="duration"
          value={details.duration}
          readOnly
          className="mt-1 block w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-md shadow-sm sm:text-sm"
        />
      </div>

      {/* Interests */}
      <div className="md:col-span-2">
        <label htmlFor="interests" className="block text-sm font-medium text-gray-700">Interests</label>
        <textarea
          name="interests"
          id="interests"
          rows={3}
          value={details.interests}
          onChange={handleChange}
          className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
          placeholder="e.g., Art, History, Fine Dining, Shopping, Nature"
          required
        />
      </div>
      
      {/* Buttons */}
      <div className="md:col-span-2 pt-2 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={handleCheckFlightsClick}
              disabled={isLoading || isCheckingFlights || isCheckingWeather}
              className="w-full inline-flex justify-center items-center px-6 py-3 border border-gray-300 text-base font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-200 disabled:cursor-not-allowed transition-colors"
            >
              {isCheckingFlights ? 'Checking...' : 'Check Flight Availability'}
            </button>
            <button
              type="button"
              onClick={handleCheckWeatherClick}
              disabled={isLoading || isCheckingFlights || isCheckingWeather}
              className="w-full inline-flex justify-center items-center px-6 py-3 border border-gray-300 text-base font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-200 disabled:cursor-not-allowed transition-colors"
            >
              {isCheckingWeather ? 'Checking...' : 'Check Weather Forecast'}
            </button>
        </div>

        <button
          type="submit"
          disabled={isLoading || isCheckingFlights || isCheckingWeather}
          className="w-full inline-flex justify-center items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? 'Crafting Your Trip...' : 'Generate Itinerary'}
        </button>
      </div>
    </form>
  );
};

export default ItineraryForm;
