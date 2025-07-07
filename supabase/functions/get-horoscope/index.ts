
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Function to get current date in IST
const getCurrentDateIST = () => {
  const now = new Date();
  // Convert to IST (UTC + 5:30)
  const istOffset = 5.5 * 60 * 60 * 1000; // 5.5 hours in milliseconds
  const istTime = new Date(now.getTime() + istOffset);
  return istTime.toISOString().split('T')[0]; // Return YYYY-MM-DD format
};

// Function to format date for display in IST
const formatDateIST = (dateString: string) => {
  const date = new Date(dateString + 'T00:00:00Z');
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istDate = new Date(date.getTime() + istOffset);
  
  return istDate.toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'Asia/Kolkata'
  });
};

// Enhanced fallback horoscope data with more detailed and varied content
const enhancedHoroscopeData = {
  aries: {
    description: "Mars energizes your ambition today, making it an excellent time for new ventures and bold decisions. Your natural leadership qualities shine brightly, attracting opportunities that align with your goals. Trust your instincts when it comes to career moves, as your intuition is particularly sharp. However, remember to balance assertiveness with diplomacy in your interactions.",
    compatibility: "Leo, Sagittarius",
    lucky_number: Math.floor(Math.random() * 50) + 1,
    lucky_time: "2 PM to 4 PM",
    color: "Crimson Red",
    mood: "Dynamic and Confident"
  },
  taurus: {
    description: "Venus blesses your financial sector today, bringing stability and potential growth to your resources. Your practical approach to money matters will serve you well. Focus on long-term investments rather than quick gains. In relationships, your steady and reliable nature draws people to you. Take time to enjoy life's simple pleasures.",
    compatibility: "Virgo, Capricorn",
    lucky_number: Math.floor(Math.random() * 50) + 1,
    lucky_time: "10 AM to 12 PM",
    color: "Emerald Green",
    mood: "Grounded and Serene"
  },
  gemini: {
    description: "Mercury enhances your communication skills today, making it perfect for important conversations and negotiations. Your wit and adaptability open doors to new connections and opportunities. Social interactions bring unexpected benefits. However, try to focus your energy rather than scattering it across too many projects. Learning something new will be particularly rewarding.",
    compatibility: "Libra, Aquarius",
    lucky_number: Math.floor(Math.random() * 50) + 1,
    lucky_time: "6 PM to 8 PM",
    color: "Bright Yellow",
    mood: "Curious and Sociable"
  },
  cancer: {
    description: "The Moon heightens your emotional intuition today, making it an ideal time for family matters and home improvements. Your nurturing nature is appreciated by those around you. Trust your gut feelings about people and situations. Creative projects flourish under today's energy. Take care of your emotional well-being and don't hesitate to seek comfort from loved ones.",
    compatibility: "Scorpio, Pisces",
    lucky_number: Math.floor(Math.random() * 50) + 1,
    lucky_time: "8 AM to 10 AM",
    color: "Pearl Silver",
    mood: "Intuitive and Caring"
  },
  leo: {
    description: "The Sun illuminates your path to success today, bringing recognition and admiration from others. Your natural charisma is at its peak, making this an excellent time for presentations or public appearances. Creative endeavors receive special favor. However, remember to share the spotlight with others and acknowledge their contributions. Generosity of spirit brings unexpected rewards.",
    compatibility: "Aries, Sagittarius",
    lucky_number: Math.floor(Math.random() * 50) + 1,
    lucky_time: "12 PM to 2 PM",
    color: "Royal Gold",
    mood: "Radiant and Generous"
  },
  virgo: {
    description: "Mercury sharpens your analytical abilities today, making it perfect for detailed work and problem-solving. Your methodical approach leads to significant breakthroughs. Health and wellness deserve extra attention - consider starting a new fitness routine or improving your diet. Organization and planning will be your keys to success. Trust in your ability to perfect whatever you touch.",
    compatibility: "Taurus, Capricorn",
    lucky_number: Math.floor(Math.random() * 50) + 1,
    lucky_time: "9 AM to 11 AM",
    color: "Deep Navy",
    mood: "Precise and Productive"
  },
  libra: {
    description: "Venus brings harmony to your relationships today, making it an ideal time for reconciliation and partnership negotiations. Your diplomatic skills are your greatest asset. Aesthetic matters and beautiful surroundings inspire you. Balance is key in all areas of life - avoid extremes. Justice and fairness in your dealings with others will bring positive karma your way.",
    compatibility: "Gemini, Aquarius",
    lucky_number: Math.floor(Math.random() * 50) + 1,
    lucky_time: "4 PM to 6 PM",
    color: "Soft Pink",
    mood: "Balanced and Harmonious"
  },
  scorpio: {
    description: "Pluto intensifies your transformative powers today, allowing you to see beneath surface appearances. Your investigative abilities uncover hidden truths that benefit you greatly. Emotional depth and psychological insight give you an advantage in understanding others. Trust your powerful intuition, especially in matters involving shared resources or intimate relationships.",
    compatibility: "Cancer, Pisces",
    lucky_number: Math.floor(Math.random() * 50) + 1,
    lucky_time: "10 PM to 12 AM",
    color: "Deep Maroon",
    mood: "Intense and Perceptive"
  },
  sagittarius: {
    description: "Jupiter expands your horizons today, bringing opportunities for travel, learning, or philosophical growth. Your optimistic outlook attracts good fortune and interesting people. Higher education or teaching others brings satisfaction. Adventure calls to you - whether physical or intellectual. Your honesty and directness, while appreciated, should be tempered with tact.",
    compatibility: "Aries, Leo",
    lucky_number: Math.floor(Math.random() * 50) + 1,
    lucky_time: "3 PM to 5 PM",
    color: "Royal Purple",
    mood: "Adventurous and Optimistic"
  },
  capricorn: {
    description: "Saturn rewards your patience and hard work today with tangible progress toward your goals. Your disciplined approach and practical wisdom guide you to success. Authority figures may offer valuable guidance or opportunities. Long-term planning and strategic thinking are favored. Remember that slow and steady wins the race - avoid rushing important decisions.",
    compatibility: "Taurus, Virgo",
    lucky_number: Math.floor(Math.random() * 50) + 1,
    lucky_time: "7 AM to 9 AM",
    color: "Earth Brown",
    mood: "Determined and Practical"
  },
  aquarius: {
    description: "Uranus sparks your innovative thinking today, leading to breakthrough ideas and unique solutions. Your humanitarian instincts guide you toward helping others while advancing your own goals. Technology and social networks play a beneficial role. Your independence and originality set you apart from the crowd. Group activities and friendships bring unexpected benefits.",
    compatibility: "Gemini, Libra",
    lucky_number: Math.floor(Math.random() * 50) + 1,
    lucky_time: "11 AM to 1 PM",
    color: "Electric Blue",
    mood: "Innovative and Independent"
  },
  pisces: {
    description: "Neptune enhances your intuitive and creative abilities today, making it perfect for artistic pursuits and spiritual growth. Your compassionate nature draws others to you for guidance and comfort. Dreams and meditation provide valuable insights. Trust your psychic impressions about people and situations. Water-related activities or locations bring peace and inspiration.",
    compatibility: "Cancer, Scorpio",
    lucky_number: Math.floor(Math.random() * 50) + 1,
    lucky_time: "9 PM to 11 PM",
    color: "Ocean Teal",
    mood: "Dreamy and Compassionate"
  }
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { sign } = await req.json();

    if (!sign) {
      return new Response(
        JSON.stringify({ error: 'Zodiac sign is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const signLower = sign.toLowerCase();
    const fallbackData = enhancedHoroscopeData[signLower as keyof typeof enhancedHoroscopeData];

    if (!fallbackData) {
      return new Response(
        JSON.stringify({ error: 'Invalid zodiac sign' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get current date in IST
    const currentDateIST = getCurrentDateIST();
    
    let horoscopeResponse;

    // Try multiple APIs for better reliability
    try {
      // Try the primary API first
      const response = await fetch(`https://aztro.sameerkumar.website/?sign=${signLower}&day=today`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (response.ok) {
        const externalData = await response.json();
        console.log('Successfully fetched from primary API:', externalData);
        
        horoscopeResponse = {
          sign: sign,
          horoscope: externalData.description || fallbackData.description,
          date: currentDateIST,
          date_formatted: formatDateIST(currentDateIST),
          compatibility: externalData.compatibility || fallbackData.compatibility,
          lucky_number: externalData.lucky_number || fallbackData.lucky_number.toString(),
          lucky_time: externalData.lucky_time || fallbackData.lucky_time,
          color: externalData.color || fallbackData.color,
          mood: externalData.mood || fallbackData.mood
        };
      } else {
        throw new Error(`Primary API failed with status: ${response.status}`);
      }
    } catch (primaryError) {
      console.log('Primary API failed, trying backup API:', primaryError);
      
      // Try backup API
      try {
        const backupResponse = await fetch(`https://horoscope-app-api.vercel.app/api/v1/get-horoscope/daily?sign=${signLower}&day=TODAY`);
        
        if (backupResponse.ok) {
          const backupData = await backupResponse.json();
          console.log('Successfully fetched from backup API:', backupData);
          
          horoscopeResponse = {
            sign: sign,
            horoscope: backupData.data?.horoscope_data || fallbackData.description,
            date: currentDateIST,
            date_formatted: formatDateIST(currentDateIST),
            compatibility: fallbackData.compatibility,
            lucky_number: fallbackData.lucky_number.toString(),
            lucky_time: fallbackData.lucky_time,
            color: fallbackData.color,
            mood: fallbackData.mood
          };
        } else {
          throw new Error(`Backup API failed with status: ${backupResponse.status}`);
        }
      } catch (backupError) {
        console.log('Both APIs failed, using enhanced fallback data:', backupError);
        
        // Use enhanced fallback data with dynamic elements and IST date
        horoscopeResponse = {
          sign: sign,
          horoscope: fallbackData.description,
          date: currentDateIST,
          date_formatted: formatDateIST(currentDateIST),
          compatibility: fallbackData.compatibility,
          lucky_number: fallbackData.lucky_number.toString(),
          lucky_time: fallbackData.lucky_time,
          color: fallbackData.color,
          mood: fallbackData.mood
        };
      }
    }

    return new Response(JSON.stringify(horoscopeResponse), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in get-horoscope function:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to fetch horoscope' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
