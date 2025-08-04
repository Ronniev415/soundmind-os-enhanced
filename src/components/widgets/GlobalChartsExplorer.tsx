import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

interface ChartTrack {
  id: string;
  name: string;
  artist_name: string;
  image_url?: string;
  position: number;
  movement?: number;
  streams?: number;
  platform: string;
}

const GlobalChartsExplorer = () => {
  const [charts, setCharts] = useState<ChartTrack[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState("spotify");
  const [selectedCountry, setSelectedCountry] = useState("US");
  const [error, setError] = useState<string | null>(null);

  // Updated platforms based on actual ChartMetric API availability
  const platforms = [
    { id: "spotify", name: "Spotify" },
    { id: "itunes", name: "Apple Music" },
    { id: "youtube", name: "YouTube" },
    { id: "shazam", name: "Shazam" },
  ];

  // Updated countries based on ChartMetric API availability
  const countries = [
    { code: "US", name: "United States" },
    { code: "GB", name: "United Kingdom" },
    { code: "DE", name: "Germany" },
    { code: "FR", name: "France" },
    { code: "CA", name: "Canada" },
    { code: "AU", name: "Australia" },
    { code: "JP", name: "Japan" },
    { code: "KR", name: "South Korea" },
  ];

  const fetchCharts = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Use correct ChartMetric charts endpoint format
      const { data, error: apiError } = await supabase.functions.invoke('chartmetric-api', {
        body: { endpoint: `/charts/${selectedPlatform}?country_code=${selectedCountry}&date=latest&limit=50` }
      });
      
      if (apiError) {
        throw new Error(apiError.message || 'API request failed');
      }

      if (!data) {
        throw new Error('No data received from ChartMetric API');
      }

      // Handle different response structures from ChartMetric
      let tracks = [];
      if (data.obj && Array.isArray(data.obj)) {
        tracks = data.obj;
      } else if (Array.isArray(data)) {
        tracks = data;
      } else if (data.tracks && Array.isArray(data.tracks)) {
        tracks = data.tracks;
      } else {
        console.warn('Unexpected data structure:', data);
        setCharts([]);
        return;
      }

      const processedCharts: ChartTrack[] = tracks.slice(0, 20).map((track: any, index: number) => ({
        id: track.cm_track || track.id || `${index}`,
        name: track.name || track.track_name || 'Unknown Track',
        artist_name: track.artist_name || track.artist || 'Unknown Artist',
        image_url: track.image_url || track.artwork_url || '/placeholder.svg',
        position: track.position || track.current_position || (index + 1),
        movement: track.position_change || track.movement || 0,
        streams: track.streams || track.play_count,
        platform: selectedPlatform
      }));
      
      setCharts(processedCharts);
    } catch (error) {
      console.error('Failed to fetch charts:', error);
      setError(`Failed to load ${selectedPlatform} charts for ${selectedCountry}. This endpoint may not be available.`);
      setCharts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCharts();
  }, [selectedPlatform, selectedCountry]);

  return (
    <Card className="bg-slate-800 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white">Global Charts Explorer</CardTitle>
        <CardDescription className="text-slate-400">
          Explore trending music across platforms and regions
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex gap-4 mb-6">
          <Select value={selectedPlatform} onValueChange={setSelectedPlatform}>
            <SelectTrigger className="w-40 bg-slate-700 border-slate-600 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-slate-700 border-slate-600">
              {platforms.map(platform => (
                <SelectItem 
                  key={platform.id} 
                  value={platform.id}
                  className="text-white focus:bg-slate-600"
                >
                  {platform.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedCountry} onValueChange={setSelectedCountry}>
            <SelectTrigger className="w-40 bg-slate-700 border-slate-600 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-slate-700 border-slate-600">
              {countries.map(country => (
                <SelectItem 
                  key={country.code} 
                  value={country.code}
                  className="text-white focus:bg-slate-600"
                >
                  {country.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button 
            onClick={fetchCharts}
            disabled={loading}
            className="bg-purple-600 hover:bg-purple-700"
          >
            {loading ? 'Loading...' : 'Refresh'}
          </Button>
        </div>

        {error && (
          <div className="text-center py-8 text-red-400">
            <p>{error}</p>
            <Button 
              onClick={fetchCharts}
              className="mt-2 bg-purple-600 hover:bg-purple-700"
            >
              Try Again
            </Button>
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4 p-4 bg-slate-700 rounded-lg">
                <Skeleton className="h-12 w-12 rounded bg-slate-600" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-48 bg-slate-600" />
                  <Skeleton className="h-3 w-32 bg-slate-600" />
                </div>
                <Skeleton className="h-6 w-12 bg-slate-600" />
              </div>
            ))}
          </div>
        ) : charts.length > 0 ? (
          <div className="space-y-3">
            {charts.map((track) => (
              <div 
                key={track.id} 
                className="flex items-center justify-between p-4 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors"
              >
                <div className="flex items-center space-x-4">
                  <div className="text-2xl font-bold text-purple-400 w-8">
                    #{track.position}
                  </div>
                  
                  <img 
                    src={track.image_url} 
                    alt={track.name}
                    className="h-12 w-12 rounded object-cover"
                  />
                  
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-white truncate">{track.name}</h4>
                    <p className="text-sm text-slate-300 truncate">{track.artist_name}</p>
                    {track.streams && (
                      <p className="text-xs text-slate-400">
                        {track.streams.toLocaleString()} streams
                      </p>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {track.movement !== 0 && (
                    <Badge 
                      variant={track.movement > 0 ? "default" : "destructive"}
                      className="text-xs"
                    >
                      {track.movement > 0 ? `↑${track.movement}` : `↓${Math.abs(track.movement)}`}
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : !error ? (
          <div className="text-center py-8 text-slate-400">
            <p>No chart data available for this platform and country.</p>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
};

export default GlobalChartsExplorer;