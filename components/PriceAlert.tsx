
import React from 'react';

interface PriceAlertProps {
  message: string;
}

const PriceAlert: React.FC<PriceAlertProps> = ({ message }) => {
  return (
    <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-800 p-4 rounded-md" role="alert">
      <p className="font-bold">Price Alert</p>
      <p>{message}</p>
    </div>
  );
};

export default PriceAlert;
