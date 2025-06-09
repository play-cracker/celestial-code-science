
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { name, date, time, place } = await req.json();

    if (!name || !date || !time || !place) {
      return new Response(
        JSON.stringify({ error: 'All birth details are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Generate approximate coordinates based on place name hash
    // This is a simplified approach for demonstration
    const placeHash = place.toLowerCase().split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const lat = (placeHash % 180) - 90; // Generate lat between -90 and 90
    const lon = (placeHash % 360) - 180; // Generate lon between -180 and 180

    // Using a simplified calculation based on birth details
    const birthDate = new Date(date + 'T' + time);
    const dayOfYear = Math.floor((birthDate.getTime() - new Date(birthDate.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
    
    // Simplified zodiac calculation based on day of year
    const zodiacSigns = [
      'Capricorn', 'Aquarius', 'Pisces', 'Aries', 'Taurus', 'Gemini',
      'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius'
    ];
    
    const sunSignIndex = Math.floor((dayOfYear + 10) / 30.4) % 12;
    const moonSignIndex = (sunSignIndex + Math.floor(lat / 30)) % 12;
    const ascendantIndex = (sunSignIndex + Math.floor(lon / 30)) % 12;

    // Mock planetary positions (in a real app, you'd use astronomical calculations)
    const planets = {
      sun: zodiacSigns[sunSignIndex],
      moon: zodiacSigns[moonSignIndex],
      mars: zodiacSigns[(sunSignIndex + 2) % 12],
      mercury: zodiacSigns[(sunSignIndex + 1) % 12],
      jupiter: zodiacSigns[(sunSignIndex + 4) % 12],
      venus: zodiacSigns[(sunSignIndex + 3) % 12],
      saturn: zodiacSigns[(sunSignIndex + 8) % 12],
      rahu: zodiacSigns[(sunSignIndex + 6) % 12],
      ketu: zodiacSigns[(sunSignIndex + 0) % 12]
    };

    // Mock house positions
    const houses = {
      '1st House (Ascendant)': zodiacSigns[ascendantIndex],
      '2nd House (Wealth)': zodiacSigns[(ascendantIndex + 1) % 12],
      '3rd House (Siblings)': zodiacSigns[(ascendantIndex + 2) % 12],
      '4th House (Home)': zodiacSigns[(ascendantIndex + 3) % 12],
      '5th House (Children)': zodiacSigns[(ascendantIndex + 4) % 12],
      '6th House (Health)': zodiacSigns[(ascendantIndex + 5) % 12],
      '7th House (Marriage)': zodiacSigns[(ascendantIndex + 6) % 12],
      '8th House (Longevity)': zodiacSigns[(ascendantIndex + 7) % 12],
      '9th House (Fortune)': zodiacSigns[(ascendantIndex + 8) % 12],
      '10th House (Career)': zodiacSigns[(ascendantIndex + 9) % 12],
      '11th House (Gains)': zodiacSigns[(ascendantIndex + 10) % 12],
      '12th House (Loss)': zodiacSigns[(ascendantIndex + 11) % 12]
    };

    const kundaliData = {
      name,
      date,
      time,
      place,
      sun_sign: zodiacSigns[sunSignIndex],
      moon_sign: zodiacSigns[moonSignIndex],
      ascendant: zodiacSigns[ascendantIndex],
      planets,
      houses
    };

    return new Response(JSON.stringify(kundaliData), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in generate-kundali function:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to generate Kundali' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
