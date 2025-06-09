
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Sample horoscope data as fallback
const horoscopeData = {
  aries: {
    description: "Today brings new opportunities for leadership and initiative. Your natural confidence will open doors that seemed closed before. Trust your instincts in professional matters.",
    compatibility: "Leo",
    lucky_number: "7",
    lucky_time: "2 PM to 4 PM",
    color: "Red",
    mood: "Energetic"
  },
  taurus: {
    description: "Focus on financial stability and long-term planning today. Your practical nature will help you make sound decisions. Avoid impulsive purchases.",
    compatibility: "Virgo",
    lucky_number: "14",
    lucky_time: "10 AM to 12 PM",
    color: "Green",
    mood: "Steady"
  },
  gemini: {
    description: "Communication is key today. Your wit and charm will help you navigate social situations with ease. New connections may prove beneficial.",
    compatibility: "Libra",
    lucky_number: "3",
    lucky_time: "6 PM to 8 PM",
    color: "Yellow",
    mood: "Curious"
  },
  cancer: {
    description: "Family and home matters take priority today. Trust your intuition when making important decisions. Emotional connections deepen.",
    compatibility: "Scorpio",
    lucky_number: "21",
    lucky_time: "8 AM to 10 AM",
    color: "Silver",
    mood: "Nurturing"
  },
  leo: {
    description: "Your creative energy is at its peak today. Take center stage and let your talents shine. Recognition for past efforts is coming your way.",
    compatibility: "Sagittarius",
    lucky_number: "1",
    lucky_time: "12 PM to 2 PM",
    color: "Gold",
    mood: "Confident"
  },
  virgo: {
    description: "Attention to detail will serve you well today. Organize your priorities and tackle tasks methodically. Health and wellness should be your focus.",
    compatibility: "Capricorn",
    lucky_number: "6",
    lucky_time: "9 AM to 11 AM",
    color: "Navy Blue",
    mood: "Analytical"
  },
  libra: {
    description: "Balance and harmony are essential today. Seek compromise in conflicts and focus on relationships. Beauty and aesthetics inspire you.",
    compatibility: "Aquarius",
    lucky_number: "15",
    lucky_time: "4 PM to 6 PM",
    color: "Pink",
    mood: "Harmonious"
  },
  scorpio: {
    description: "Deep transformation is occurring beneath the surface. Trust your powerful intuition and embrace change. Secrets may be revealed.",
    compatibility: "Pisces",
    lucky_number: "8",
    lucky_time: "10 PM to 12 AM",
    color: "Maroon",
    mood: "Intense"
  },
  sagittarius: {
    description: "Adventure calls to you today. Expand your horizons through travel or learning. Your optimism attracts good fortune.",
    compatibility: "Aries",
    lucky_number: "9",
    lucky_time: "3 PM to 5 PM",
    color: "Purple",
    mood: "Adventurous"
  },
  capricorn: {
    description: "Hard work and determination pay off today. Focus on your career goals and long-term ambitions. Authority figures may offer guidance.",
    compatibility: "Taurus",
    lucky_number: "10",
    lucky_time: "7 AM to 9 AM",
    color: "Brown",
    mood: "Ambitious"
  },
  aquarius: {
    description: "Innovation and originality set you apart today. Embrace your unique perspective and share your ideas with others. Technology favors you.",
    compatibility: "Gemini",
    lucky_number: "11",
    lucky_time: "11 AM to 1 PM",
    color: "Turquoise",
    mood: "Independent"
  },
  pisces: {
    description: "Your intuition and creativity flow freely today. Trust your dreams and artistic visions. Spiritual insights bring peace and understanding.",
    compatibility: "Cancer",
    lucky_number: "12",
    lucky_time: "9 PM to 11 PM",
    color: "Sea Green",
    mood: "Dreamy"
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
    const todayData = horoscopeData[signLower as keyof typeof horoscopeData];

    if (!todayData) {
      return new Response(
        JSON.stringify({ error: 'Invalid zodiac sign' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Try the external API first, fallback to our data
    let horoscopeResponse;
    try {
      const response = await fetch(`https://aztro.sameerkumar.website/?sign=${signLower}&day=today`, {
        method: 'POST',
      });

      if (response.ok) {
        const externalData = await response.json();
        horoscopeResponse = {
          sign: sign,
          horoscope: externalData.description || todayData.description,
          date: externalData.current_date || new Date().toISOString().split('T')[0],
          compatibility: externalData.compatibility || todayData.compatibility,
          lucky_number: externalData.lucky_number || todayData.lucky_number,
          lucky_time: externalData.lucky_time || todayData.lucky_time,
          color: externalData.color || todayData.color,
          mood: externalData.mood || todayData.mood
        };
      } else {
        throw new Error('External API failed');
      }
    } catch (error) {
      console.log('External API failed, using fallback data:', error);
      // Use our fallback data
      horoscopeResponse = {
        sign: sign,
        horoscope: todayData.description,
        date: new Date().toISOString().split('T')[0],
        compatibility: todayData.compatibility,
        lucky_number: todayData.lucky_number,
        lucky_time: todayData.lucky_time,
        color: todayData.color,
        mood: todayData.mood
      };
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
