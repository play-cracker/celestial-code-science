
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
    const { sign } = await req.json();

    if (!sign) {
      return new Response(
        JSON.stringify({ error: 'Zodiac sign is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Using Aztro API (free horoscope API)
    const response = await fetch(`https://aztro.sameerkumar.website/?sign=${sign}&day=today`, {
      method: 'POST',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch horoscope data');
    }

    const horoscopeData = await response.json();

    // Format the response
    const formattedResponse = {
      sign: sign,
      horoscope: horoscopeData.description,
      date: horoscopeData.current_date,
      compatibility: horoscopeData.compatibility,
      lucky_number: horoscopeData.lucky_number,
      lucky_time: horoscopeData.lucky_time,
      color: horoscopeData.color,
      mood: horoscopeData.mood
    };

    return new Response(JSON.stringify(formattedResponse), {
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
