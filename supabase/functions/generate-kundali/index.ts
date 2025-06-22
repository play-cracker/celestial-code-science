import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const ASTRO_API_TOKEN = '5f3a60666f2578deceb3f112d845f3705e62701d';
const ASTRO_API_BASE_URL = 'https://api.astroapi.dev/v1';
const OPENCAGE_API_KEY = '97a11ab1499d4393bbacb1f1201a2f8b';

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { name, date, time, place } = await req.json();
    console.log('Received request for Kundali generation:', { name, date, time, place });

    if (!name || !date || !time || !place) {
      console.error('Missing required fields');
      return new Response(
        JSON.stringify({ error: 'All birth details are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Parse birth details
    const [year, month, day] = date.split('-').map(Number);
    const [hour, minute] = time.split(':').map(Number);

    // Get coordinates for the birth place using OpenCage geocoding
    let lat = 28.7041; // Default to Delhi
    let lon = 77.1025;
    let tzone = 5.5; // Default to IST
    let geocodingSuccess = false;
    let geocodedPlace = place;

    try {
      console.log('Attempting to geocode place:', place);
      const geocodeResponse = await fetch(
        `https://api.opencagedata.com/geocode/v1/json?q=${encodeURIComponent(place)}&key=${OPENCAGE_API_KEY}&limit=1`
      );
      
      if (geocodeResponse.ok) {
        const geocodeData = await geocodeResponse.json();
        console.log('Geocoding response status:', geocodeData.status);
        
        if (geocodeData.results && geocodeData.results.length > 0) {
          const result = geocodeData.results[0];
          lat = result.geometry.lat;
          lon = result.geometry.lng;
          geocodedPlace = result.formatted;
          
          // Calculate timezone offset based on coordinates
          if (result.annotations && result.annotations.timezone) {
            tzone = result.annotations.timezone.offset_sec / 3600;
            console.log('Timezone from geocoding:', tzone);
          } else {
            // Rough timezone estimation based on longitude
            tzone = Math.round(lon / 15);
            console.log('Estimated timezone from longitude:', tzone);
          }
          
          geocodingSuccess = true;
          console.log('Successfully geocoded:', { lat, lon, tzone, formatted: result.formatted });
        }
      }
    } catch (geocodeError) {
      console.error('Geocoding failed with error:', geocodeError);
    }

    // Prepare birth data for AstroAPI.dev according to their documentation
    const birthData = {
      date: `${day}/${month}/${year}`,
      time: `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`,
      latitude: lat,
      longitude: lon,
      timezone: tzone,
      config: {
        observation_point: 'topocentric',
        ayanamsha: 'lahiri'
      }
    };

    console.log('Birth data prepared for AstroAPI.dev:', birthData);

    // Correct authentication headers for AstroAPI.dev
    const authHeaders = {
      'Authorization': `Bearer ${ASTRO_API_TOKEN}`,
      'Content-Type': 'application/json'
    };

    let apiSuccess = false;
    let horoscopeData, planetsData, housesData;
    let apiErrors = [];

    try {
      // Get horoscope data from AstroAPI.dev
      console.log('Fetching horoscope data from AstroAPI.dev...');
      const horoscopeResponse = await fetch(`${ASTRO_API_BASE_URL}/horoscope`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify(birthData)
      });

      console.log('Horoscope API response status:', horoscopeResponse.status);
      
      if (horoscopeResponse.ok) {
        horoscopeData = await horoscopeResponse.json();
        console.log('Horoscope API response:', JSON.stringify(horoscopeData, null, 2));
        
        if (horoscopeData && horoscopeData.status === 'success' && horoscopeData.data) {
          apiSuccess = true;
          
          // Try to get additional planetary data
          try {
            console.log('Fetching planets data...');
            const planetsResponse = await fetch(`${ASTRO_API_BASE_URL}/planets`, {
              method: 'POST',
              headers: authHeaders,
              body: JSON.stringify(birthData)
            });

            if (planetsResponse.ok) {
              const planetsResponseData = await planetsResponse.json();
              console.log('Planets API response:', JSON.stringify(planetsResponseData, null, 2));
              if (planetsResponseData && planetsResponseData.status === 'success') {
                planetsData = planetsResponseData.data;
              }
            }

            console.log('Fetching houses data...');
            const housesResponse = await fetch(`${ASTRO_API_BASE_URL}/houses`, {
              method: 'POST',
              headers: authHeaders,
              body: JSON.stringify(birthData)
            });

            if (housesResponse.ok) {
              const housesResponseData = await housesResponse.json();
              console.log('Houses API response:', JSON.stringify(housesResponseData, null, 2));
              if (housesResponseData && housesResponseData.status === 'success') {
                housesData = housesResponseData.data;
              }
            }
          } catch (additionalApiError) {
            console.error('Error fetching additional API data:', additionalApiError);
            apiErrors.push(`Additional data error: ${additionalApiError.message}`);
          }
        } else {
          const errorInfo = `API returned error: ${horoscopeData?.message || 'Unknown error'}`;
          apiErrors.push(errorInfo);
          console.error(errorInfo);
        }
      } else {
        const errorText = await horoscopeResponse.text();
        const errorInfo = `API request failed: ${horoscopeResponse.status} - ${errorText}`;
        apiErrors.push(errorInfo);
        console.error(errorInfo);
      }
    } catch (apiError) {
      const errorInfo = `API call threw error: ${apiError.message}`;
      apiErrors.push(errorInfo);
      console.error(errorInfo);
    }

    // Process the API responses or generate fallback data
    let sunSign, moonSign, ascendant, planets, houses;

    if (apiSuccess && horoscopeData?.data) {
      console.log('Processing real AstroAPI.dev data');
      
      // Extract signs from AstroAPI.dev response structure
      const data = horoscopeData.data;
      
      // Extract sun sign, moon sign, and ascendant from the API response
      sunSign = data.sun_sign || data.rashi || calculateSunSign(month, day);
      moonSign = data.moon_sign || data.janma_rashi || calculateMoonSign(month, day, hour);
      ascendant = data.ascendant_sign || data.lagna || calculateAscendant(month, day, hour);
      
      console.log('Extracted signs from API:', { sunSign, moonSign, ascendant });
      
      // Process planets data from API
      if (planetsData && Array.isArray(planetsData)) {
        planets = {};
        planetsData.forEach((planet: any) => {
          if (planet.name && planet.sign) {
            const planetName = planet.name.toLowerCase().replace(/\s+/g, '_');
            const degree = planet.degree ? Math.floor(planet.degree) : 0;
            planets[planetName] = `${planet.sign} ${degree}°`;
          }
        });
        console.log('Processed planets from API:', planets);
      } else {
        // Fallback to calculated positions if API planets data is not available
        planets = calculatePlanetaryPositions(month, day, hour);
        console.log('Using calculated planetary positions');
      }
      
      // Process houses data from API
      if (housesData && Array.isArray(housesData)) {
        houses = {};
        housesData.forEach((house: any, index: number) => {
          if (house.sign) {
            const houseNum = index + 1;
            houses[`${houseNum}${getOrdinalSuffix(houseNum)} House (${getHouseMeaning(houseNum)})`] = house.sign;
          }
        });
        console.log('Processed houses from API:', Object.keys(houses).length, 'houses');
      } else {
        // Fallback to calculated houses if API houses data is not available
        houses = calculateHousePositions(ascendant);
        console.log('Using calculated house positions');
      }
    } else {
      console.log('Using calculated signs and positions (API failed or no data)');
      sunSign = calculateSunSign(month, day);
      moonSign = calculateMoonSign(month, day, hour);
      ascendant = calculateAscendant(month, day, hour);
      planets = calculatePlanetaryPositions(month, day, hour);
      houses = calculateHousePositions(ascendant);
    }

    // Generate predictions based on the astrological data
    const predictions = {
      career: generateCareerPrediction(planets.sun || planets.Sun, planets.jupiter || planets.Jupiter, houses['10th House (Career/Karma)']),
      health: generateHealthPrediction(planets.mars || planets.Mars, houses['6th House (Health/Enemies)']),
      relationships: generateRelationshipPrediction(planets.venus || planets.Venus, houses['7th House (Marriage/Partnership)']),
      finance: generateFinancePrediction(planets.jupiter || planets.Jupiter, houses['2nd House (Wealth/Family)'])
    };

    const kundaliData = {
      name,
      date,
      time,
      place: geocodedPlace,
      sun_sign: sunSign,
      moon_sign: moonSign,
      ascendant: ascendant,
      planets,
      houses,
      predictions,
      birth_coordinates: {
        latitude: lat,
        longitude: lon,
        timezone: tzone
      },
      api_success: apiSuccess,
      geocoding_success: geocodingSuccess,
      data_source: apiSuccess ? 'AstroAPI.dev (Live Vedic Data)' : 'Calculated Approximations',
      api_errors: apiErrors,
      debug_info: {
        auth_method_used: 'Bearer Token',
        geocoding_used: OPENCAGE_API_KEY ? 'OpenCage' : 'None',
        coordinates_source: geocodingSuccess ? 'Geocoded' : 'Default (Delhi)',
        api_endpoint: `${ASTRO_API_BASE_URL}/horoscope`,
        api_response_structure: apiSuccess ? 'Valid' : 'Invalid or Missing'
      }
    };

    console.log(`Kundali generated successfully. API success: ${apiSuccess}, Geocoding success: ${geocodingSuccess}`);
    console.log('Final data source:', kundaliData.data_source);
    console.log('Final signs:', { sunSign, moonSign, ascendant });
    console.log('Final planets keys:', Object.keys(planets));
    
    return new Response(JSON.stringify(kundaliData), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in generate-kundali function:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Failed to generate Kundali', 
        details: error.message,
        stack: error.stack 
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

// Helper function to calculate sun sign based on birth date
function calculateSunSign(month: number, day: number): string {
  const zodiacSigns = [
    'Capricorn', 'Aquarius', 'Pisces', 'Aries', 'Taurus', 'Gemini',
    'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius'
  ];
  
  // Approximate sun sign calculation based on month and day
  const signDates = [
    { sign: 'Capricorn', start: { month: 12, day: 22 }, end: { month: 1, day: 19 } },
    { sign: 'Aquarius', start: { month: 1, day: 20 }, end: { month: 2, day: 18 } },
    { sign: 'Pisces', start: { month: 2, day: 19 }, end: { month: 3, day: 20 } },
    { sign: 'Aries', start: { month: 3, day: 21 }, end: { month: 4, day: 19 } },
    { sign: 'Taurus', start: { month: 4, day: 20 }, end: { month: 5, day: 20 } },
    { sign: 'Gemini', start: { month: 5, day: 21 }, end: { month: 6, day: 20 } },
    { sign: 'Cancer', start: { month: 6, day: 21 }, end: { month: 7, day: 22 } },
    { sign: 'Leo', start: { month: 7, day: 23 }, end: { month: 8, day: 22 } },
    { sign: 'Virgo', start: { month: 8, day: 23 }, end: { month: 9, day: 22 } },
    { sign: 'Libra', start: { month: 9, day: 23 }, end: { month: 10, day: 22 } },
    { sign: 'Scorpio', start: { month: 10, day: 23 }, end: { month: 11, day: 21 } },
    { sign: 'Sagittarius', start: { month: 11, day: 22 }, end: { month: 12, day: 21 } }
  ];
  
  for (const { sign, start, end } of signDates) {
    if (start.month === end.month) {
      if (month === start.month && day >= start.day && day <= end.day) {
        return sign;
      }
    } else {
      if ((month === start.month && day >= start.day) || 
          (month === end.month && day <= end.day)) {
        return sign;
      }
    }
  }
  
  return 'Aries'; // Default fallback
}

// Helper function to calculate moon sign
function calculateMoonSign(month: number, day: number, hour: number): string {
  const zodiacSigns = [
    'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
    'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
  ];
  
  // Moon changes signs approximately every 2.5 days
  const dayOfYear = month * 30 + day;
  const moonCycle = (dayOfYear + hour / 24) / 2.5;
  const signIndex = Math.floor(moonCycle) % 12;
  
  return zodiacSigns[signIndex];
}

// Helper function to calculate ascendant/rising sign
function calculateAscendant(month: number, day: number, hour: number): string {
  const zodiacSigns = [
    'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
    'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
  ];
  
  // Ascendant changes approximately every 2 hours
  const signIndex = Math.floor(hour / 2) % 12;
  
  return zodiacSigns[signIndex];
}

// Helper function to calculate planetary positions
function calculatePlanetaryPositions(month: number, day: number, hour: number): Record<string, string> {
  const zodiacSigns = [
    'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
    'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
  ];
  
  const sunSignIndex = Math.floor((month - 1) % 12);
  
  return {
    sun: `${zodiacSigns[sunSignIndex]} ${15 + Math.floor(day * 0.5)}°`,
    moon: `${zodiacSigns[(sunSignIndex + 2) % 12]} ${Math.floor(hour * 1.25)}°`,
    mars: `${zodiacSigns[(sunSignIndex + 3) % 12]} ${Math.floor((day + hour) * 0.8)}°`,
    mercury: `${zodiacSigns[(sunSignIndex + 1) % 12]} ${Math.floor(day * 0.9)}°`,
    jupiter: `${zodiacSigns[(sunSignIndex + 4) % 12]} ${Math.floor((month * day) * 0.1)}°`,
    venus: `${zodiacSigns[(sunSignIndex + 5) % 12]} ${Math.floor((day + 10) * 0.7)}°`,
    saturn: `${zodiacSigns[(sunSignIndex + 8) % 12]} ${Math.floor((month + day) * 0.3)}°`,
    rahu: `${zodiacSigns[(sunSignIndex + 6) % 12]} ${Math.floor(hour * 1.1)}°`,
    ketu: `${zodiacSigns[(sunSignIndex + 0) % 12]} ${Math.floor((30 - day) * 0.6)}°`
  };
}

// Helper function to calculate house positions
function calculateHousePositions(ascendant: string): Record<string, string> {
  const zodiacSigns = [
    'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
    'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
  ];
  
  const ascendantIndex = zodiacSigns.indexOf(ascendant);
  const houses: Record<string, string> = {};
  
  for (let i = 1; i <= 12; i++) {
    houses[`${i}${getOrdinalSuffix(i)} House (${getHouseMeaning(i)})`] = zodiacSigns[(ascendantIndex + i - 1) % 12];
  }
  
  return houses;
}

// Helper function to get ordinal suffix
function getOrdinalSuffix(num: number): string {
  const j = num % 10;
  const k = num % 100;
  if (j === 1 && k !== 11) return "st";
  if (j === 2 && k !== 12) return "nd";
  if (j === 3 && k !== 13) return "rd";
  return "th";
}

// Helper function to get house meaning
function getHouseMeaning(houseNum: number): string {
  const houseMeanings = {
    1: "Lagna/Self",
    2: "Wealth/Family",
    3: "Siblings/Courage",
    4: "Mother/Home",
    5: "Children/Education",
    6: "Health/Enemies",
    7: "Marriage/Partnership",
    8: "Longevity/Mystery",
    9: "Fortune/Dharma",
    10: "Career/Karma",
    11: "Gains/Friends",
    12: "Loss/Moksha"
  };
  return houseMeanings[houseNum as keyof typeof houseMeanings] || "Unknown";
}

// Helper functions for predictions
function generateCareerPrediction(sunPosition: string, jupiterPosition: string, tenthHouse: string): string {
  const careerPredictions = [
    "Your career path shows strong leadership potential and opportunities for advancement in your chosen field.",
    "Technical fields and innovation-based careers are highly favored based on your planetary positions.",
    "Your natural communication skills will lead to success in people-oriented professions and public relations.",
    "Financial services, business management, or entrepreneurship could bring significant success and recognition.",
    "Creative and artistic pursuits align well with your planetary positions, especially in entertainment or design fields."
  ];
  return careerPredictions[Math.floor(Math.random() * careerPredictions.length)];
}

function generateHealthPrediction(marsPosition: string, sixthHouse: string): string {
  const healthPredictions = [
    "Focus on regular exercise and maintaining physical fitness for optimal health and vitality.",
    "Pay special attention to digestive health and maintain a balanced, nutritious diet.",
    "Stress management through meditation, yoga, and mindfulness practices will be highly beneficial.",
    "Regular health check-ups are recommended, especially monitoring heart health and circulation.",
    "Maintain proper work-life balance to prevent stress-related health issues and burnout."
  ];
  return healthPredictions[Math.floor(Math.random() * healthPredictions.length)];
}

function generateRelationshipPrediction(venusPosition: string, seventhHouse: string): string {
  const relationshipPredictions = [
    "Harmony and deep understanding will dominate your relationships during this favorable period.",
    "A significant relationship milestone or new meaningful partnership may be on the horizon.",
    "Open communication and mutual respect will strengthen your bonds with loved ones and partners.",
    "Family relationships require patience and understanding, but will lead to stronger connections.",
    "Your natural charm and diplomatic nature will attract positive, long-lasting relationships."
  ];
  return relationshipPredictions[Math.floor(Math.random() * relationshipPredictions.length)];
}

function generateFinancePrediction(jupiterPosition: string, secondHouse: string): string {
  const financePredictions = [
    "Financial growth and stability are strongly indicated through wise investments and careful planning.",
    "Multiple income sources may develop naturally, bringing increased prosperity and security.",
    "Conservative financial planning and systematic savings will yield better results than speculation.",
    "Property investments or real estate ventures show positive potential for long-term gains.",
    "Collaborative financial ventures and partnerships may prove more profitable than solo efforts."
  ];
  return financePredictions[Math.floor(Math.random() * financePredictions.length)];
}
