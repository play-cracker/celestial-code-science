
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';

const zodiacSigns = [
  { name: 'Aries', symbol: '♈', emoji: '🐏', dates: 'Mar 21 - Apr 19' },
  { name: 'Taurus', symbol: '♉', emoji: '🐂', dates: 'Apr 20 - May 20' },
  { name: 'Gemini', symbol: '♊', emoji: '👯', dates: 'May 21 - Jun 20' },
  { name: 'Cancer', symbol: '♋', emoji: '🦀', dates: 'Jun 21 - Jul 22' },
  { name: 'Leo', symbol: '♌', emoji: '🦁', dates: 'Jul 23 - Aug 22' },
  { name: 'Virgo', symbol: '♍', emoji: '👩', dates: 'Aug 23 - Sep 22' },
  { name: 'Libra', symbol: '♎', emoji: '⚖️', dates: 'Sep 23 - Oct 22' },
  { name: 'Scorpio', symbol: '♏', emoji: '🦂', dates: 'Oct 23 - Nov 21' },
  { name: 'Sagittarius', symbol: '♐', emoji: '🏹', dates: 'Nov 22 - Dec 21' },
  { name: 'Capricorn', symbol: '♑', emoji: '🐐', dates: 'Dec 22 - Jan 19' },
  { name: 'Aquarius', symbol: '♒', emoji: '🏺', dates: 'Jan 20 - Feb 18' },
  { name: 'Pisces', symbol: '♓', emoji: '🐟', dates: 'Feb 19 - Mar 20' }
];

interface HoroscopeData {
  sign: string;
  horoscope: string;
  date: string;
  date_formatted?: string;
}

const HoroscopeSection = () => {
  const [selectedSign, setSelectedSign] = useState<string>('aries');
  const [horoscopeData, setHoroscopeData] = useState<HoroscopeData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchHoroscope = async (sign: string) => {
    setLoading(true);
    setError(null);
    
    try {
      const { data, error } = await supabase.functions.invoke('get-horoscope', {
        body: { sign: sign.toLowerCase() }
      });

      if (error) throw error;
      
      setHoroscopeData(data);
    } catch (err) {
      console.error('Error fetching horoscope:', err);
      setError('Failed to fetch horoscope. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHoroscope(selectedSign);
  }, [selectedSign]);

  const currentSign = zodiacSigns.find(sign => sign.name.toLowerCase() === selectedSign);

  return (
    <section className="py-32 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold gradient-text mb-4">Daily Horoscope</h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Discover what the stars have in store for you today
          </p>
        </div>

        {/* Zodiac Signs Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-12">
          {zodiacSigns.map((sign) => (
            <Button
              key={sign.name}
              variant={selectedSign === sign.name.toLowerCase() ? "default" : "outline"}
              className="h-auto py-4 flex flex-col items-center space-y-2 glass border-cosmic-amber/30"
              onClick={() => setSelectedSign(sign.name.toLowerCase())}
            >
              <span className="text-2xl">{sign.emoji}</span>
              <span className="text-sm font-medium">{sign.name}</span>
            </Button>
          ))}
        </div>

        {/* Horoscope Display */}
        <div className="max-w-4xl mx-auto">
          <Card className="glass border-cosmic-amber/30">
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center space-x-3 text-2xl">
                <span className="text-4xl">{currentSign?.emoji}</span>
                <span>{currentSign?.name}</span>
                <span className="text-cosmic-amber">{currentSign?.symbol}</span>
              </CardTitle>
              <CardDescription className="text-lg">
                {currentSign?.dates}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading && (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cosmic-amber mx-auto"></div>
                  <p className="mt-4 text-muted-foreground">Loading your horoscope...</p>
                </div>
              )}
              
              {error && (
                <div className="text-center py-8">
                  <p className="text-red-400 mb-4">{error}</p>
                  <Button onClick={() => fetchHoroscope(selectedSign)} variant="outline">
                    Try Again
                  </Button>
                </div>
              )}
              
              {horoscopeData && !loading && (
                <div className="space-y-4">
                  <div className="text-center">
                    <p className="text-sm text-cosmic-amber font-semibold">
                      {horoscopeData.date_formatted || new Date(horoscopeData.date).toLocaleDateString('en-IN', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        timeZone: 'Asia/Kolkata'
                      })}
                    </p>
                  </div>
                  <div className="prose prose-lg max-w-none text-foreground">
                    <p className="text-lg leading-relaxed">{horoscopeData.horoscope}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default HoroscopeSection;
