
import { GoogleGenAI, Type } from "@google/genai";
import { TripDetails, Itinerary, FlightDetails, FlightOption, WeatherForecast } from '../types';

// FIX: Per coding guidelines, API_KEY is assumed to be present in the environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const itinerarySchema = {
    type: Type.OBJECT,
    properties: {
        tripTitle: {
            type: Type.STRING,
            description: "A catchy and descriptive title for the trip. e.g., '5-Day Artistic Adventure in Paris'",
        },
        dailyPlans: {
            type: Type.ARRAY,
            description: "An array of daily plans for the entire duration of the trip.",
            items: {
                type: Type.OBJECT,
                properties: {
                    day: { 
                        type: Type.INTEGER, 
                        description: "The day number, starting from 1." 
                    },
                    title: { 
                        type: Type.STRING, 
                        description: "A short, engaging title for the day's theme. e.g., 'Louvre, Latin Quarter & Leisure'" 
                    },
                    activities: {
                        type: Type.ARRAY,
                        description: "A list of activities planned for the day.",
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                time: { 
                                    type: Type.STRING,
                                    description: "The suggested time for the activity, e.g., '9:00 AM' or 'Afternoon'."
                                },
                                description: { 
                                    type: Type.STRING,
                                    description: "A detailed description of the activity, place, or restaurant."
                                },
                                type: {
                                    type: Type.STRING,
                                    description: "The category of the activity.",
                                    enum: ['FOOD', 'ART', 'HISTORY', 'SHOPPING', 'NATURE', 'SIGHTSEEING', 'LEISURE', 'TRAVEL', 'ACCOMMODATION'],
                                },
                            },
                            required: ["time", "description", "type"],
                        },
                    },
                },
                required: ["day", "title", "activities"],
            },
        },
    },
    required: ["tripTitle", "dailyPlans"],
};

const flightDetailsSchema = {
    type: Type.OBJECT,
    properties: {
        status: {
            type: Type.STRING,
            description: "Indicates if flights are available.",
            enum: ['AVAILABLE', 'NOT_AVAILABLE'],
        },
        options: {
            type: Type.ARRAY,
            description: "A list of available flight options. This can be empty if status is NOT_AVAILABLE.",
            items: {
                type: Type.OBJECT,
                properties: {
                    airline: { type: Type.STRING, description: "Name of the airline, e.g., 'IndiGo'" },
                    flightNumber: { type: Type.STRING, description: "Flight number, e.g., '6E 2043'" },
                    departureTime: { type: Type.STRING, description: "Departure time in 24-hour format, e.g., '06:30'" },
                    arrivalTime: { type: Type.STRING, description: "Arrival time in 24-hour format, e.g., '09:00'" },
                    duration: { type: Type.STRING, description: "Total flight duration, e.g., '3h 30m'" },
                    stops: { type: Type.INTEGER, description: "Number of stops, 0 for non-stop." },
                    priceInr: { type: Type.INTEGER, description: "Price of the flight in INR." },
                    seatStatus: {
                        type: Type.STRING,
                        description: "Seat availability status.",
                        enum: ['AVAILABLE', 'LIMITED', 'SOLD_OUT']
                    },
                },
                required: ["airline", "flightNumber", "departureTime", "arrivalTime", "duration", "stops", "priceInr", "seatStatus"],
            },
        },
    },
    required: ["status", "options"],
};

const weatherForecastSchema = {
    type: Type.OBJECT,
    properties: {
        daily: {
            type: Type.ARRAY,
            description: "An array of daily weather forecasts for the specified date range.",
            items: {
                type: Type.OBJECT,
                properties: {
                    date: { type: Type.STRING, description: "The date for the forecast in YYYY-MM-DD format." },
                    dayOfWeek: { type: Type.STRING, description: "The day of the week, e.g., 'Monday'." },
                    highTempCelsius: { type: Type.INTEGER, description: "The high temperature for the day in Celsius." },
                    lowTempCelsius: { type: Type.INTEGER, description: "The low temperature for the day in Celsius." },
                    condition: {
                        type: Type.STRING,
                        description: "A single-word summary of the weather condition.",
                        enum: ['SUNNY', 'CLOUDY', 'RAINY', 'PARTLY_CLOUDY', 'WINDY', 'SNOWY']
                    },
                    description: { type: Type.STRING, description: "A brief, user-friendly description of the weather, e.g., 'Clear skies and warm'." }
                },
                required: ["date", "dayOfWeek", "highTempCelsius", "lowTempCelsius", "condition", "description"]
            }
        }
    },
    required: ["daily"]
};

export const checkFlightAvailability = async (origin: string, destination: string, date: string): Promise<FlightDetails> => {
    const prompt = `
        Act as a flight search engine API. For a flight search from ${origin} to ${destination} on ${date}, provide a list of 3 to 5 realistic but fictional flight options.
        - Include plausible airline names (e.g., IndiGo, Vistara, Air India, Emirates, Qatar Airways), flight numbers, departure and arrival times, durations, and number of stops.
        - Prices should be in Indian Rupees (INR) and be reasonable for the route.
        - Assign a seat availability status for each flight: 'AVAILABLE', 'LIMITED', or 'SOLD_OUT'.
        - If it's plausible that no flights are available for this route on the given day, respond with a status of 'NOT_AVAILABLE' and an empty options array.
        - Structure the response strictly according to the provided JSON schema.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: flightDetailsSchema,
                temperature: 0.5,
            },
        });

        const jsonText = response.text;
        if (!jsonText) {
            throw new Error("Received an empty response from the AI for flight availability.");
        }
        
        const parsedDetails = JSON.parse(jsonText.trim());
        return parsedDetails as FlightDetails;

    } catch (error) {
        console.error("Error checking flight availability:", error);
        throw new Error("Failed to check flight availability. The AI might be busy. Please try again.");
    }
};

export const getWeatherForecast = async (destination: string, startDate: string, endDate: string): Promise<WeatherForecast> => {
    const prompt = `
        Act as a weather forecast API. Provide a realistic but fictional daily weather forecast for ${destination} from ${startDate} to ${endDate}.
        - For each day, provide the date, day of the week, high and low temperatures in Celsius, a general weather condition, and a short description.
        - Ensure the weather is plausible for the location and time of year.
        - Structure the response strictly according to the provided JSON schema.
    `;
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: weatherForecastSchema,
                temperature: 0.3,
            },
        });
        const jsonText = response.text;
        if (!jsonText) {
            throw new Error("Received an empty response from the AI for weather forecast.");
        }
        const parsedForecast = JSON.parse(jsonText.trim());
        return parsedForecast as WeatherForecast;
    } catch (error) {
        console.error("Error fetching weather forecast:", error);
        throw new Error("Failed to fetch weather forecast. The AI might be busy. Please try again.");
    }
};

export const generateItinerary = async (details: TripDetails, selectedFlight: FlightOption | null, weatherForecast: WeatherForecast | null): Promise<Itinerary> => {
    let flightInfoPrompt = '';
    if (selectedFlight) {
        flightInfoPrompt = `
        IMPORTANT: The user has already selected their flight. The itinerary MUST be built around these fixed travel times.
        - Selected Flight: ${selectedFlight.airline} ${selectedFlight.flightNumber}
        - Departure from ${details.origin}: ${selectedFlight.departureTime} on ${details.startDate}
        - Arrival in ${details.destination}: ${selectedFlight.arrivalTime} on ${details.startDate}
        - The first day's activities must begin after the flight arrival, allowing 2-3 hours for airport procedures, travel to accommodation, and check-in.
        - The last day's activities must conclude leaving sufficient time (at least 4 hours before a hypothetical similar return flight time) for travel to the airport and check-in procedures.
        `;
    }

    let weatherInfoPrompt = '';
    if (weatherForecast && weatherForecast.daily.length > 0) {
        const forecastString = weatherForecast.daily.map(d => 
            `- ${d.date} (${d.dayOfWeek}): ${d.description}, High: ${d.highTempCelsius}°C, Low: ${d.lowTempCelsius}°C.`
        ).join('\n');
        weatherInfoPrompt = `
        IMPORTANT: The user has the following weather forecast. The itinerary MUST take this into account.
        - Suggest indoor activities (museums, indoor shopping, cafes) on days with forecasts of RAINY or SNOWY conditions.
        - Suggest outdoor activities (parks, walking tours, beaches) on days with SUNNY or PARTLY_CLOUDY conditions.
        - Here is the forecast:
        ${forecastString}
        `;
    }
    
    const prompt = `
        Create a personalized travel itinerary based on the following details:
        - Origin City: ${details.origin}
        - Destination: ${details.destination}
        - Travel Dates: ${details.startDate} to ${details.endDate}
        - Trip Duration: ${details.duration} days
        - Interests: ${details.interests}
        - Total budget for the trip: Approximately $${details.totalBudget} USD. Use this as the primary constraint for all recommendations.
        - Note: The flight price is approximately $${details.flightBudget} USD (already accounted for from the selected flight) and is part of the total budget.
        
        ${flightInfoPrompt}
        ${weatherInfoPrompt}

        Generate a detailed, day-by-day itinerary. The combined cost of accommodation, food, and activities should fit comfortably within the remaining budget after flights. For each day, provide a sequence of activities including:
        1. Recommended places to visit (museums, landmarks, parks, etc.).
        2. Restaurant suggestions for breakfast, lunch, and dinner. Provide a mix of options (e.g., budget-friendly local spots, mid-range cafes) suitable for the budget.
        3. Accommodation suggestions (like hotels or rentals) that offer good value and align with the budget.
        4. Leisure time or shopping opportunities.
        5. Include travel time considerations between locations where relevant.

        Ensure the itinerary is logical, geographically efficient, and tailored to the user's interests and the provided total budget. Structure the response according to the provided JSON schema. Be creative and make it sound like an exciting plan!
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: itinerarySchema,
                temperature: 0.7,
            },
        });

        const jsonText = response.text;
        if (!jsonText) {
            throw new Error("Received an empty response from the AI.");
        }
        
        // FIX: Trim whitespace from the response to prevent JSON parsing errors.
        const parsedItinerary = JSON.parse(jsonText.trim());
        return parsedItinerary as Itinerary;

    } catch (error) {
        console.error("Error generating itinerary:", error);
        throw new Error("Failed to generate itinerary. The AI may be experiencing high traffic. Please try again later.");
    }
};
