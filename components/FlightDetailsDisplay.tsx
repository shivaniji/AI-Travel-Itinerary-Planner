
import React from 'react';
import { FlightDetails, FlightOption, SeatAvailability } from '../types';
import { TravelIcon } from './Icons';

interface FlightDetailsDisplayProps {
  details: FlightDetails;
  onSelectFlight: (flight: FlightOption) => void;
  selectedFlight: FlightOption | null;
}

const SeatStatusBadge: React.FC<{ status: SeatAvailability }> = ({ status }) => {
    const baseClasses = "px-2.5 py-0.5 text-xs font-semibold rounded-full";
    let statusClasses = "";
    let statusText = "";

    switch (status) {
        case SeatAvailability.AVAILABLE:
            statusClasses = "bg-green-100 text-green-800";
            statusText = "Available";
            break;
        case SeatAvailability.LIMITED:
            statusClasses = "bg-yellow-100 text-yellow-800";
            statusText = "Limited Seats";
            break;
        case SeatAvailability.SOLD_OUT:
            statusClasses = "bg-red-100 text-red-800";
            statusText = "Sold Out";
            break;
        default:
            statusClasses = "bg-gray-100 text-gray-800";
            statusText = "Unknown";
            break;
    }
    return <span className={`${baseClasses} ${statusClasses}`}>{statusText}</span>;
};

const FlightOptionCard: React.FC<{ 
    option: FlightOption;
    isSelected: boolean;
    onSelect: () => void;
}> = ({ option, isSelected, onSelect }) => {
    const cardClasses = `border rounded-lg p-4 transition-all duration-200 ${
        isSelected ? 'border-blue-500 ring-2 ring-blue-200 bg-blue-50' : 'border-gray-200 bg-white'
    }`;
    
    return (
        <div className={cardClasses}>
            <div className="flex flex-col sm:flex-row justify-between sm:items-center">
                <div>
                    <div className="flex items-center space-x-3">
                        <span className="font-bold text-lg text-gray-800">{option.airline}</span>
                        <span className="text-sm text-gray-500">{option.flightNumber}</span>
                    </div>
                    <div className="flex items-center space-x-2 mt-2 text-gray-600">
                        <span className="font-semibold">{option.departureTime}</span>
                        <span>→</span>
                        <span className="font-semibold">{option.arrivalTime}</span>
                        <span className="text-gray-400">({option.duration})</span>
                    </div>
                </div>
                <div className="mt-4 sm:mt-0 text-left sm:text-right">
                    <p className="text-xl font-bold text-gray-900">₹{option.priceInr.toLocaleString('en-IN')}</p>
                    <SeatStatusBadge status={option.seatStatus} />
                </div>
            </div>
            <div className="mt-4 flex justify-end">
                <button
                    onClick={onSelect}
                    disabled={option.seatStatus === SeatAvailability.SOLD_OUT}
                    className={`w-full sm:w-auto px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                        isSelected
                            ? 'bg-blue-600 text-white cursor-default'
                            : option.seatStatus === SeatAvailability.SOLD_OUT
                            ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                            : 'bg-white text-blue-600 border border-blue-500 hover:bg-blue-50'
                    }`}
                >
                    {isSelected ? 'Selected' : 'Select Flight'}
                </button>
            </div>
        </div>
    );
};

const FlightDetailsDisplay: React.FC<FlightDetailsDisplayProps> = ({ details, onSelectFlight, selectedFlight }) => {
  if (details.status === 'NOT_AVAILABLE' || details.options.length === 0) {
    return (
      <div className="bg-white p-6 rounded-xl shadow-lg mt-8 text-center">
        <h3 className="text-xl font-semibold text-gray-800">No Flights Found</h3>
        <p className="text-gray-500 mt-2">We couldn't find any available flights for the selected date. Please try a different date.</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg mt-8">
      <h3 className="text-2xl font-bold text-gray-900 mb-4">Available Flights</h3>
      <div className="space-y-4">
        {details.options.map((option, index) => (
          <FlightOptionCard
            key={`${option.flightNumber}-${index}`}
            option={option}
            isSelected={selectedFlight?.flightNumber === option.flightNumber && selectedFlight?.departureTime === option.departureTime}
            onSelect={() => onSelectFlight(option)}
          />
        ))}
      </div>
    </div>
  );
};

export default FlightDetailsDisplay;
