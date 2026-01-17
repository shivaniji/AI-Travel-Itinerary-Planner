
import React from 'react';

interface LoadingSpinnerProps {
    message?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ message = "Generating your personalized itinerary..." }) => {
  return (
    <div className="flex flex-col items-center justify-center my-10">
      <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-500"></div>
      <p className="mt-4 text-lg text-gray-600">{message}</p>
      <p className="text-sm text-gray-500">This might take a moment.</p>
    </div>
  );
};

export default LoadingSpinner;
