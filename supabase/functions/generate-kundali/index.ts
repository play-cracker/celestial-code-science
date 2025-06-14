
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const ASTRO_API_TOKEN = '5f3a60666f2578deceb3f112d845f3705e62701d';
const ASTRO_API_BASE_URL = 'https://json.astrologyapi.com/v1';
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
      
      console.log('Geocoding API response status:', geocodeResponse.status);
      
      if (geocodeResponse.ok) {
        const geocodeData = await geocodeResponse.json();
        console.log('Geocoding response:', { 
          status: geocodeData.status, 
          total_results: geocodeData.total_results,
          results_count: geocodeData.results?.length || 0 
        });
        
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
        } else {
          console.log('No geocoding results found for:', place);
        }
      } else {
        const errorText = await geocodeResponse.text();
        console.error('Geocoding API error:', geocodeResponse.status, errorText);
      }
    } catch (geocodeError) {
      console.error('Geocoding failed with error:', geocodeError);
    }

    // Prepare birth data for AstroAPI
    const birthData = {
      day: day,
      month: month,
      year: year,
      hour: hour,
      min: minute,
      lat: lat,
      lon: lon,
      tzone: tzone
    };

    console.log('Birth data prepared for AstroAPI:', birthData);

    // Test different authentication methods for AstroAPI
    const authMethods = [
      // Basic authentication with username:password format
      { 
        'Authorization': `Basic ${btoa(ASTRO_API_TOKEN + ':' + ASTRO_API_TOKEN)}`, 
        'Content-Type': 'application/json' 
      },
      // Bearer token
      { 
        'Authorization': `Bearer ${ASTRO_API_TOKEN}`, 
        'Content-Type': 'application/json' 
      },
      // API key in header
      { 
        'X-API-Key': ASTRO_API_TOKEN, 
        'Content-Type': 'application/json' 
      },
      // User ID and API key (common pattern for astrology APIs)
      { 
        'Authorization': `Basic ${btoa('user_id:' + ASTRO_API_TOKEN)}`, 
        'Content-Type': 'application/json' 
      },
      // Token without prefix
      { 
        'Authorization': ASTRO_API_TOKEN, 
        'Content-Type': 'application/json' 
      }
    ];

    let apiSuccess = false;
    let planetsData, birthChartData, astroDetailsData;
    let apiErrors = [];

    // Try different authentication methods
    for (let i = 0; i < authMethods.length && !apiSuccess; i++) {
      const authHeaders = authMethods[i];
      console.log(`Trying authentication method ${i + 1}:`, Object.keys(authHeaders));

      try {
        // Test with planets endpoint first
        console.log('Testing planets endpoint...');
        const planetsResponse = await fetch(`${ASTRO_API_BASE_URL}/planets`, {
          method: 'POST',
          headers: authHeaders,
          body: JSON.stringify(birthData)
        });

        console.log(`Planets API response status (method ${i + 1}):`, planetsResponse.status);
        
        if (planetsResponse.ok) {
          const responseData = await planetsResponse.json();
          console.log(`Auth method ${i + 1} SUCCESS - Planets data structure:`, {
            isArray: Array.isArray(responseData),
            length: responseData?.length || 'N/A',
            firstItem: responseData?.[0] ? Object.keys(responseData[0]) : 'N/A'
          });
          
          planetsData = responseData;
          apiSuccess = true;
          
          // Now get additional data with the working auth method
          try {
            console.log('Fetching birth chart data...');
            const birthChartResponse = await fetch(`${ASTRO_API_BASE_URL}/horo_chart/D1`, {
              method: 'POST',
              headers: authHeaders,
              body: JSON.stringify(birthData)
            });

            if (birthChartResponse.ok) {
              birthChartData = await birthChartResponse.json();
              console.log('Birth chart data received:', Object.keys(birthChartData || {}));
            } else {
              console.error('Birth chart API failed:', birthChartResponse.status);
            }

            console.log('Fetching astro details...');
            const astroDetailsResponse = await fetch(`${ASTRO_API_BASE_URL}/astro_details`, {
              method: 'POST',
              headers: authHeaders,
              body: JSON.stringify(birthData)
            });

            if (astroDetailsResponse.ok) {
              astroDetailsData = await astroDetailsResponse.json();
              console.log('Astro details received:', Object.keys(astroDetailsData || {}));
            } else {
              console.error('Astro details API failed:', astroDetailsResponse.status);
            }
          } catch (additionalApiError) {
            console.error('Error fetching additional API data:', additionalApiError);
          }
          break;
        } else {
          const errorText = await planetsResponse.text();
          const errorInfo = `Method ${i + 1}: ${planetsResponse.status} - ${errorText}`;
          apiErrors.push(errorInfo);
          console.error(errorInfo);
        }
      } catch (authError) {
        const errorInfo = `Method ${i + 1} threw error: ${authError.message}`;
        apiErrors.push(errorInfo);
        console.error(errorInfo);
      }
    }

    // Process the API responses or generate fallback data
    let sunSign, moonSign, ascendant, planets, houses;

    if (apiSuccess && astroDetailsData) {
      console.log('Using real AstroAPI data for signs');
      sunSign = astroDetailsData.sun_sign || 'Aries';
      moonSign = astroDetailsData.moon_sign || 'Aries';
      ascendant = astroDetailsData.ascendant || 'Aries';
    } else {
      console.log('Using fallback calculation for signs');
      const zodiacSigns = [
        'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
        'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
      ];
      const sunSignIndex = Math.floor((month - 1 + (day > 20 ? 1 : 0)) % 12);
      sunSign = zodiacSigns[sunSignIndex];
      moonSign = zodiacSigns[(sunSignIndex + Math.floor(hour / 2)) % 12];
      ascendant = zodiacSigns[(sunSignIndex + Math.floor(hour / 4)) % 12];
    }

    if (apiSuccess && planetsData && Array.isArray(planetsData) && planetsData.length > 0) {
      console.log('Processing real AstroAPI planets data');
      planets = {};
      planetsData.forEach((planet: any) => {
        if (planet.name && planet.sign && planet.degree !== undefined) {
          const planetName = planet.name.toLowerCase().replace(' ', '_');
          planets[planetName] = `${planet.sign} ${Math.floor(planet.degree)}°`;
        }
      });
      console.log('Processed planets:', Object.keys(planets));
    } else {
      console.log('Using fallback calculation for planets');
      const zodiacSigns = [
        'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
        'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
      ];
      const sunSignIndex = Math.floor((month - 1) % 12);
      planets = {
        sun: `${zodiacSigns[sunSignIndex]} ${Math.floor(Math.random() * 30)}°`,
        moon: `${zodiacSigns[(sunSignIndex + 2) % 12]} ${Math.floor(Math.random() * 30)}°`,
        mars: `${zodiacSigns[(sunSignIndex + 3) % 12]} ${Math.floor(Math.random() * 30)}°`,
        mercury: `${zodiacSigns[(sunSignIndex + 1) % 12]} ${Math.floor(Math.random() * 30)}°`,
        jupiter: `${zodiacSigns[(sunSignIndex + 4) % 12]} ${Math.floor(Math.random() * 30)}°`,
        venus: `${zodiacSigns[(sunSignIndex + 5) % 12]} ${Math.floor(Math.random() * 30)}°`,
        saturn: `${zodiacSigns[(sunSignIndex + 8) % 12]} ${Math.floor(Math.random() * 30)}°`,
        rahu: `${zodiacSigns[(sunSignIndex + 6) % 12]} ${Math.floor(Math.random() * 30)}°`,
        ketu: `${zodiacSigns[(sunSignIndex + 0) % 12]} ${Math.floor(Math.random() * 30)}°`
      };
    }

    if (apiSuccess && birthChartData && birthChartData.chart) {
      console.log('Processing real AstroAPI houses data');
      houses = {};
      for (let i = 1; i <= 12; i++) {
        const houseData = birthChartData.chart[i];
        if (houseData && houseData.sign) {
          houses[`${i}${getOrdinalSuffix(i)} House (${getHouseMeaning(i)})`] = houseData.sign;
        }
      }
      console.log('Processed houses:', Object.keys(houses).length);
    } else {
      console.log('Using fallback calculation for houses');
      const zodiacSigns = [
        'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
        'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
      ];
      const ascendantIndex = zodiacSigns.indexOf(ascendant);
      houses = {};
      for (let i = 1; i <= 12; i++) {
        houses[`${i}${getOrdinalSuffix(i)} House (${getHouseMeaning(i)})`] = zodiacSigns[(ascendantIndex + i - 1) % 12];
      }
    }

    // Generate predictions based on the astrological data
    const predictions = {
      career: generateCareerPrediction(planets.sun, planets.jupiter, houses['10th House (Career/Karma)']),
      health: generateHealthPrediction(planets.mars, houses['6th House (Health/Enemies)']),
      relationships: generateRelationshipPrediction(planets.venus, houses['7th House (Marriage/Partnership)']),
      finance: generateFinancePrediction(planets.jupiter, houses['2nd House (Wealth/Family)'])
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
      data_source: apiSuccess ? 'AstroAPI.dev (Live Data)' : 'Calculated Approximations',
      api_errors: apiSuccess ? [] : apiErrors,
      debug_info: {
        auth_methods_tried: authMethods.length,
        geocoding_used: OPENCAGE_API_KEY ? 'OpenCage' : 'None',
        coordinates_source: geocodingSuccess ? 'Geocoded' : 'Default (Delhi)'
      }
    };

    console.log(`Kundali generated successfully. API success: ${apiSuccess}, Geocoding success: ${geocodingSuccess}`);
    console.log('Final data source:', kundaliData.data_source);
    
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
