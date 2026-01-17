
import React from 'react';
import { WeatherForecast, DailyWeather, WeatherCondition } from '../types';
import { SunnyIcon, CloudyIcon, RainyIcon, PartlyCloudyIcon, WindyIcon, SnowyIcon } from './Icons';

interface WeatherForecastDisplayProps {
  forecast: WeatherForecast;
}

const weatherIconMap: Record<WeatherCondition, React.ReactElement> = {
  [WeatherCondition.SUNNY]: <SunnyIcon className="h-10 w-10 text-yellow-500" />,
  [WeatherCondition.CLOUDY]: <CloudyIcon className="h-10 w-10 text-gray-500" />,
  [WeatherCondition.RAINY]: <RainyIcon className="h-10 w-10 text-blue-500" />,
  [WeatherCondition.PARTLY_CLOUDY]: <PartlyCloudyIcon className="h-10 w-10 text-gray-500" />,
  [WeatherCondition.WINDY]: <WindyIcon className="h-10 w-10 text-gray-500" />,
  [WeatherCondition.SNOWY]: <SnowyIcon className="h-10 w-10 text-blue-300" />,
};

const DailyWeatherCard: React.FC<{ daily: DailyWeather }> = ({ daily }) => (
  <div className="flex flex-col items-center justify-center p-4 bg-gray-50 rounded-lg text-center">
    <p className="font-bold text-gray-800">{daily.dayOfWeek.substring(0, 3)}</p>
    <p className="text-sm text-gray-500">{new Date(daily.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</p>
    <div className="my-2">{weatherIconMap[daily.condition]}</div>
    <div className="flex items-baseline space-x-1">
        <p className="font-semibold text-xl text-gray-900">{daily.highTempCelsius}°</p>
        <p className="text-sm text-gray-500">{daily.lowTempCelsius}°</p>
    </div>
    <p className="mt-2 text-xs text-center text-gray-600 h-8">{daily.description}</p>
  </div>
);

const WeatherForecastDisplay: React.FC<WeatherForecastDisplayProps> = ({ forecast }) => {
  return (
    <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg mt-8">
      <h3 className="text-2xl font-bold text-gray-900 mb-4">Weather Forecast</h3>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {forecast.daily.map((day) => (
          <DailyWeatherCard key={day.date} daily={day} />
        ))}
      </div>
    </div>
  );
};

export default WeatherForecastDisplay;
