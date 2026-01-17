
import React from 'react';
import { Itinerary, ActivityType, Activity } from '../types';
import { ArtIcon, FoodIcon, HistoryIcon, LeisureIcon, ShoppingIcon, SightseeingIcon, TravelIcon, NatureIcon, AccommodationIcon } from './Icons';

interface ItineraryDisplayProps {
  itinerary: Itinerary;
}

// FIX: Changed JSX.Element to React.ReactElement to resolve "Cannot find namespace 'JSX'" error.
const activityIconMap: Record<ActivityType, React.ReactElement> = {
  [ActivityType.FOOD]: <FoodIcon className="h-5 w-5 text-red-500" />,
  [ActivityType.ART]: <ArtIcon className="h-5 w-5 text-purple-500" />,
  [ActivityType.HISTORY]: <HistoryIcon className="h-5 w-5 text-yellow-600" />,
  [ActivityType.SHOPPING]: <ShoppingIcon className="h-5 w-5 text-pink-500" />,
  [ActivityType.NATURE]: <NatureIcon className="h-5 w-5 text-green-500" />,
  [ActivityType.SIGHTSEEING]: <SightseeingIcon className="h-5 w-5 text-blue-500" />,
  [ActivityType.LEISURE]: <LeisureIcon className="h-5 w-5 text-indigo-500" />,
  [ActivityType.TRAVEL]: <TravelIcon className="h-5 w-5 text-gray-500" />,
  [ActivityType.ACCOMMODATION]: <AccommodationIcon className="h-5 w-5 text-teal-500" />,
};

const ActivityItem: React.FC<{ activity: Activity }> = ({ activity }) => (
  <div className="flex items-start space-x-4">
    <div className="flex-shrink-0 w-12 text-right">
      <p className="font-semibold text-sm text-gray-800">{activity.time}</p>
    </div>
    <div className="relative flex-shrink-0">
        <span className="absolute top-1/2 -translate-y-1/2 -left-[2.1rem] h-4 w-4 bg-white border-2 border-blue-500 rounded-full"></span>
        <div className="flex items-center justify-center h-10 w-10 rounded-full bg-gray-100">
            {activityIconMap[activity.type] || <SightseeingIcon className="h-5 w-5 text-gray-500"/>}
        </div>
    </div>
    <div className="flex-grow pt-1.5">
      <p className="text-gray-600">{activity.description}</p>
    </div>
  </div>
);

const ItineraryDisplay: React.FC<ItineraryDisplayProps> = ({ itinerary }) => {
  return (
    <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg mt-8">
      <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight text-center mb-2">{itinerary.tripTitle}</h2>
      <p className="text-center text-gray-500 mb-8">Your personalized travel plan is ready!</p>
      
      <div className="space-y-8">
        {itinerary.dailyPlans.map((plan, index) => (
          <div key={plan.day}>
            <div className="flex items-center mb-4">
              <span className="flex items-center justify-center h-10 w-10 bg-blue-500 text-white font-bold rounded-full mr-4">{plan.day}</span>
              <h3 className="text-xl font-bold text-gray-800">{plan.title}</h3>
            </div>
            <div className="relative pl-14">
              <div className="absolute left-[3.15rem] top-2 bottom-2 w-0.5 bg-gray-200"></div>
              <div className="space-y-6">
                {plan.activities.map((activity, actIndex) => (
                  <ActivityItem key={actIndex} activity={activity} />
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ItineraryDisplay;