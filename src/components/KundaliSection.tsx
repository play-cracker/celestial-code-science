
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import PlaceAutocomplete from './PlaceAutocomplete';

interface KundaliData {
  name: string;
  date: string;
  time: string;
  place: string;
  sun_sign: string;
  moon_sign: string;
  ascendant: string;
  planets: Record<string, string>;
  houses: Record<string, string>;
  predictions?: {
    career: string;
    health: string;
    relationships: string;
    finance: string;
  };
  birth_coordinates?: {
    latitude: number;
    longitude: number;
    timezone: number;
  };
  api_success?: boolean;
  geocoding_success?: boolean;
  data_source?: string;
  api_errors?: string[];
  debug_info?: {
    auth_methods_tried: number;
    geocoding_used: string;
    coordinates_source: string;
  };
}

const KundaliSection = () => {
  const [formData, setFormData] = useState({
    name: '',
    date: '',
    time: '',
    place: ''
  });
  const [kundaliData, setKundaliData] = useState<KundaliData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePlaceChange = (value: string) => {
    setFormData(prev => ({ ...prev, place: value }));
  };

  const validateForm = () => {
    const { name, date, time, place } = formData;
    
    if (!name.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter your full name",
        variant: "destructive",
      });
      return false;
    }
    
    if (!date) {
      toast({
        title: "Validation Error",
        description: "Please select your date of birth",
        variant: "destructive",
      });
      return false;
    }
    
    if (!time) {
      toast({
        title: "Validation Error",
        description: "Please select your time of birth",
        variant: "destructive",
      });
      return false;
    }
    
    if (!place.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter your place of birth",
        variant: "destructive",
      });
      return false;
    }
    
    // Check if place contains both city and country
    if (!place.includes(',')) {
      toast({
        title: "Validation Error",
        description: "Please enter place as 'City, Country' format",
        variant: "destructive",
      });
      return false;
    }
    
    return true;
  };

  const generateKundali = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    setError(null);

    try {
      console.log('Generating Kundali with data:', formData);
      
      const { data, error } = await supabase.functions.invoke('generate-kundali', {
        body: formData
      });

      if (error) {
        console.error('Supabase function error:', error);
        throw error;
      }
      
      console.log('Kundali data received:', data);
      setKundaliData(data);
      
      // Show toast notification about data source
      if (data.api_success) {
        toast({
          title: "✨ Live Astronomical Data",
          description: "Your Kundali uses real-time planetary positions from AstroAPI.dev",
          duration: 5000,
        });
      } else {
        toast({
          title: "📊 Calculated Approximations",
          description: "Using mathematical calculations based on your birth details",
          variant: "destructive",
          duration: 5000,
        });
      }
    } catch (err) {
      console.error('Error generating Kundali:', err);
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(`Failed to generate Kundali: ${errorMessage}`);
      toast({
        title: "Error",
        description: "Failed to generate Kundali. Please check your details and try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold gradient-text mb-4">Kundali Generator</h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Generate your personalized birth chart with accurate Vedic astrology calculations
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Form */}
          <Card className="glass border-cosmic-amber/30">
            <CardHeader>
              <CardTitle>Birth Details</CardTitle>
              <CardDescription>
                Enter your birth information to generate your Kundali with precise planetary positions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={generateKundali} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter your full name"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="date">Date of Birth *</Label>
                  <Input
                    id="date"
                    name="date"
                    type="date"
                    value={formData.date}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="time">Time of Birth *</Label>
                  <Input
                    id="time"
                    name="time"
                    type="time"
                    value={formData.time}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="place">Place of Birth *</Label>
                  <PlaceAutocomplete
                    value={formData.place}
                    onChange={handlePlaceChange}
                    placeholder="City, Country (e.g., Mumbai, India)"
                  />
                  <p className="text-xs text-muted-foreground">
                    Please enter in format: City, Country
                  </p>
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'Generating Kundali...' : 'Generate Kundali'}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Kundali Results */}
          <Card className="glass border-cosmic-amber/30">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Your Kundali
                {kundaliData && (
                  <Badge variant={kundaliData.api_success ? "default" : "secondary"}>
                    {kundaliData.api_success ? "Live Data" : "Calculated"}
                  </Badge>
                )}
              </CardTitle>
              <CardDescription>
                {kundaliData ? 'Your personalized Vedic birth chart analysis' : 'Fill in your details to see your Kundali'}
              </CardDescription>
              {kundaliData?.data_source && (
                <div className="text-xs text-muted-foreground">
                  Data Source: {kundaliData.data_source}
                </div>
              )}
            </CardHeader>
            <CardContent>
              {loading && (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cosmic-amber mx-auto"></div>
                  <p className="mt-4 text-muted-foreground">Calculating your cosmic blueprint...</p>
                </div>
              )}

              {error && (
                <div className="text-center py-8">
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-600 text-sm">{error}</p>
                  </div>
                </div>
              )}

              {kundaliData && !loading && (
                <div className="space-y-6">
                  {/* Header Info */}
                  <div className="text-center border-b border-cosmic-amber/30 pb-4">
                    <h3 className="text-xl font-semibold">{kundaliData.name}</h3>
                    <p className="text-cosmic-amber">{kundaliData.date} • {kundaliData.time}</p>
                    <p className="text-muted-foreground">{kundaliData.place}</p>
                    {kundaliData.birth_coordinates && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {kundaliData.birth_coordinates.latitude.toFixed(4)}°N, {kundaliData.birth_coordinates.longitude.toFixed(4)}°E
                        {kundaliData.geocoding_success && " (Geocoded)"}
                      </p>
                    )}
                  </div>

                  {/* Main Signs */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-cosmic-amber/10 rounded-lg">
                      <h4 className="font-semibold text-cosmic-amber">Sun Sign</h4>
                      <p className="text-lg">{kundaliData.sun_sign}</p>
                    </div>
                    <div className="text-center p-4 bg-cosmic-amber/10 rounded-lg">
                      <h4 className="font-semibold text-cosmic-amber">Moon Sign</h4>
                      <p className="text-lg">{kundaliData.moon_sign}</p>
                    </div>
                    <div className="text-center p-4 bg-cosmic-amber/10 rounded-lg">
                      <h4 className="font-semibold text-cosmic-amber">Ascendant</h4>
                      <p className="text-lg">{kundaliData.ascendant}</p>
                    </div>
                  </div>

                  {/* Planetary Positions */}
                  <div>
                    <h4 className="font-semibold text-cosmic-amber mb-3">Planetary Positions</h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      {Object.entries(kundaliData.planets).map(([planet, position]) => (
                        <div key={planet} className="flex justify-between border-b border-cosmic-amber/20 py-1">
                          <span className="capitalize font-medium">{planet}:</span>
                          <span>{position}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* House Positions */}
                  <div>
                    <h4 className="font-semibold text-cosmic-amber mb-3">House Positions</h4>
                    <div className="space-y-1 text-sm max-h-48 overflow-y-auto">
                      {Object.entries(kundaliData.houses).map(([house, sign]) => (
                        <div key={house} className="flex justify-between border-b border-cosmic-amber/20 py-1">
                          <span className="text-xs">{house}:</span>
                          <span className="font-medium">{sign}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Predictions */}
                  {kundaliData.predictions && (
                    <div>
                      <h4 className="font-semibold text-cosmic-amber mb-3">Predictions & Insights</h4>
                      <div className="space-y-3">
                        <div className="p-3 bg-cosmic-purple/10 rounded-lg">
                          <h5 className="font-medium text-cosmic-purple mb-1">Career</h5>
                          <p className="text-sm text-muted-foreground">{kundaliData.predictions.career}</p>
                        </div>
                        <div className="p-3 bg-cosmic-blue/10 rounded-lg">
                          <h5 className="font-medium text-cosmic-blue mb-1">Health</h5>
                          <p className="text-sm text-muted-foreground">{kundaliData.predictions.health}</p>
                        </div>
                        <div className="p-3 bg-cosmic-gold/10 rounded-lg">
                          <h5 className="font-medium text-cosmic-gold mb-1">Relationships</h5>
                          <p className="text-sm text-muted-foreground">{kundaliData.predictions.relationships}</p>
                        </div>
                        <div className="p-3 bg-green-500/10 rounded-lg">
                          <h5 className="font-medium text-green-400 mb-1">Finance</h5>
                          <p className="text-sm text-muted-foreground">{kundaliData.predictions.finance}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Debug Info for Development */}
                  {kundaliData.debug_info && !kundaliData.api_success && (
                    <div className="mt-4 p-3 bg-muted/50 rounded-lg">
                      <h5 className="text-sm font-medium mb-2">Debug Information</h5>
                      <div className="text-xs text-muted-foreground space-y-1">
                        <p>Authentication methods tried: {kundaliData.debug_info.auth_methods_tried}</p>
                        <p>Geocoding service: {kundaliData.debug_info.geocoding_used}</p>
                        <p>Coordinates: {kundaliData.debug_info.coordinates_source}</p>
                        {kundaliData.api_errors && kundaliData.api_errors.length > 0 && (
                          <details className="mt-2">
                            <summary className="cursor-pointer">API Errors</summary>
                            <div className="mt-1 space-y-1">
                              {kundaliData.api_errors.map((error, index) => (
                                <p key={index} className="text-red-400">{error}</p>
                              ))}
                            </div>
                          </details>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default KundaliSection;
