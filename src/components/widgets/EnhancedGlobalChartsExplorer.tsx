import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { formatNumber } from "@/utils/chartMetricUtils";
import { TrendingUp, TrendingDown, Music, Search, RefreshCw } from "lucide-react";

interface ChartTrack {
  id: string;
  name: string;
  artist_name: string;
  image_url?: string;
  position: number;
  movement?: number;
  streams?: number;
  platform: string;
  peak_position?: number;
  weeks_on_chart?: number;
  chart_date?: string;
}

const EnhancedGlobalChartsExplorer = () => {
  const [charts, setCharts] = useState<ChartTrack[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState("spotify");
  const [selectedCountry, setSelectedCountry] = useState("global");
  const [selectedDate, setSelectedDate] = useState("latest");
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredCharts, setFilteredCharts] = useState<ChartTrack[]>([]);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const platforms = [
    { id: "spotify", name: "Spotify", icon: "🎵", color: "bg-green-500" },
    { id: "apple_music", name: "Apple Music", icon: "🍎", color: "bg-gray-500" },
    { id: "youtube", name: "YouTube", icon: "📺", color: "bg-red-500" },
    { id: "shazam", name: "Shazam", icon: "🔍", color: "bg-blue-500" },
    { id: "deezer", name: "Deezer", icon: "🎶", color: "bg-orange-500" },
  ];

  const countries = [
    { code: "global", name: "🌍 Global", flag: "🌍" },
    { code: "US", name: "🇺🇸 United States", flag: "🇺🇸" },
    { code: "GB", name: "🇬🇧 United Kingdom", flag: "🇬🇧" },
    { code: "DE", name: "🇩🇪 Germany", flag: "🇩🇪" },
    { code: "FR", name: "🇫🇷 France", flag: "🇫🇷" },
    { code: "CA", name: "🇨🇦 Canada", flag: "🇨🇦" },
    { code: "AU", name: "🇦🇺 Australia", flag: "🇦🇺" },
    { code: "JP", name: "🇯🇵 Japan", flag: "🇯🇵" },
    { code: "KR", name: "🇰🇷 South Korea", flag: "🇰🇷" },
    { code: "BR", name: "🇧🇷 Brazil", flag: "🇧🇷" },
  ];

  const dateOptions = [
    { value: "latest", label: "Latest" },
    { value: "yesterday", label: "Yesterday" },
    { value: "week_ago", label: "1 Week Ago" },
    { value: "month_ago", label: "1 Month Ago" },
  ];

  const fetchCharts = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Construct endpoint based on selected options
      let endpoint = `/charts/${selectedPlatform}`;
      
      if (selectedCountry !== "global") {
        endpoint += `/${selectedCountry}`;
      }
      
      if (selectedDate !== "latest") {
        const date = getDateString(selectedDate);
        endpoint += `/${date}`;
      } else {
        endpoint += "/latest";
      }

      const { data } = await supabase.functions.invoke('chartmetric-api', {
        body: { endpoint }
      });
      
      if (!data) {
        throw new Error('No data received from API');
      }

      // Handle different response structures
      let tracks = [];
      if (data.tracks && Array.isArray(data.tracks)) {
        tracks = data.tracks;
      } else if (Array.isArray(data)) {
        tracks = data;
      } else if (data.data && Array.isArray(data.data)) {
        tracks = data.data;
      }

      const processedCharts: ChartTrack[] = tracks.slice(0, 50).map((track: any, index: number) => ({
        id: track.id || track.track_id || `${index}`,
        name: track.name || track.track_name || 'Unknown Track',
        artist_name: track.artist_name || track.artist || 'Unknown Artist',
        image_url: track.image_url || track.artwork_url || '/placeholder.svg',
        position: track.position || track.rank || (index + 1),
        movement: track.movement || track.position_change || 0,
        streams: track.streams || track.play_count,
        platform: selectedPlatform,
        peak_position: track.peak_position,
        weeks_on_chart: track.weeks_on_chart || track.chart_duration,
        chart_date: track.chart_date || new Date().toISOString().split('T')[0]
      }));
      
      setCharts(processedCharts);
      setFilteredCharts(processedCharts);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Failed to fetch charts:', error);
      setError(`Failed to load ${selectedPlatform} charts for ${selectedCountry}. Please try again.`);
      setCharts([]);
      setFilteredCharts([]);
    } finally {
      setLoading(false);
    }
  };

  const getDateString = (dateOption: string): string => {
    const now = new Date();
    switch (dateOption) {
      case "yesterday":
        now.setDate(now.getDate() - 1);
        break;
      case "week_ago":
        now.setDate(now.getDate() - 7);
        break;
      case "month_ago":
        now.setDate(now.getDate() - 30);
        break;
      default:
        return "latest";
    }
    return now.toISOString().split('T')[0];
  };

  const handleSearch = (term: string) => {
    setSearchTerm(term);
    if (!term.trim()) {
      setFilteredCharts(charts);
      return;
    }

    const filtered = charts.filter(track =>
      track.name.toLowerCase().includes(term.toLowerCase()) ||
      track.artist_name.toLowerCase().includes(term.toLowerCase())
    );
    setFilteredCharts(filtered);
  };

  const getMovementIcon = (movement: number) => {
    if (movement > 0) return <TrendingUp className="h-4 w-4 text-green-500" />;
    if (movement < 0) return <TrendingDown className="h-4 w-4 text-red-500" />;
    return <div className="h-4 w-4" />;
  };

  const getMovementColor = (movement: number) => {
    if (movement > 0) return "bg-green-500/20 text-green-400 border-green-500/30";
    if (movement < 0) return "bg-red-500/20 text-red-400 border-red-500/30";
    return "bg-gray-500/20 text-gray-400 border-gray-500/30";
  };

  useEffect(() => {
    fetchCharts();
  }, [selectedPlatform, selectedCountry, selectedDate]);

  useEffect(() => {
    handleSearch(searchTerm);
  }, [charts, searchTerm]);

  const currentPlatform = platforms.find(p => p.id === selectedPlatform);
  const currentCountry = countries.find(c => c.code === selectedCountry);

  return (
    <Card className="bg-slate-800 border-slate-700">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-white flex items-center gap-2">
              <Music className="h-6 w-6 text-purple-400" />
              Global Charts Explorer
            </CardTitle>
            <CardDescription className="text-slate-400">
              Explore trending music across platforms and regions
              {lastUpdated && (
                <span className="block text-xs mt-1">
                  Last updated: {lastUpdated.toLocaleTimeString()}
                </span>
              )}
            </CardDescription>
          </div>
          <Button 
            onClick={fetchCharts}
            disabled={loading}
            size="sm"
            className="bg-purple-600 hover:bg-purple-700"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {/* Controls */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div>
            <label className="text-white text-sm font-medium mb-2 block">Platform</label>
            <Select value={selectedPlatform} onValueChange={setSelectedPlatform}>
              <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-700 border-slate-600">
                {platforms.map(platform => (
                  <SelectItem 
                    key={platform.id} 
                    value={platform.id}
                    className="text-white focus:bg-slate-600"
                  >
                    <div className="flex items-center gap-2">
                      <span>{platform.icon}</span>
                      {platform.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-white text-sm font-medium mb-2 block">Country/Region</label>
            <Select value={selectedCountry} onValueChange={setSelectedCountry}>
              <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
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
          </div>

          <div>
            <label className="text-white text-sm font-medium mb-2 block">Date</label>
            <Select value={selectedDate} onValueChange={setSelectedDate}>
              <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-700 border-slate-600">
                {dateOptions.map(option => (
                  <SelectItem 
                    key={option.value} 
                    value={option.value}
                    className="text-white focus:bg-slate-600"
                  >
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-white text-sm font-medium mb-2 block">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search tracks or artists..."
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10 bg-slate-700 border-slate-600 text-white placeholder-slate-400"
              />
            </div>
          </div>
        </div>

        {/* Chart Header */}
        {!loading && !error && filteredCharts.length > 0 && (
          <div className="mb-4 p-4 bg-slate-700 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${currentPlatform?.color}`}></div>
                <h3 className="text-white font-semibold">
                  {currentPlatform?.name} Charts - {currentCountry?.name}
                </h3>
              </div>
              <div className="text-slate-400 text-sm">
                {filteredCharts.length} tracks
                {searchTerm && ` (filtered from ${charts.length})`}
              </div>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="text-center py-8 text-red-400 bg-red-500/10 rounded-lg border border-red-500/20">
            <p className="mb-4">{error}</p>
            <Button 
              onClick={fetchCharts}
              className="bg-purple-600 hover:bg-purple-700"
            >
              Try Again
            </Button>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="space-y-4">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4 p-4 bg-slate-700 rounded-lg">
                <Skeleton className="h-8 w-8 rounded bg-slate-600" />
                <Skeleton className="h-12 w-12 rounded bg-slate-600" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-48 bg-slate-600" />
                  <Skeleton className="h-3 w-32 bg-slate-600" />
                </div>
                <Skeleton className="h-6 w-16 bg-slate-600" />
              </div>
            ))}
          </div>
        )}

        {/* Charts List */}
        {!loading && !error && filteredCharts.length > 0 && (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {filteredCharts.map((track) => (
              <div 
                key={track.id} 
                className="flex items-center justify-between p-4 bg-slate-700 rounded-lg hover:bg-slate-600 transition-all duration-200 group"
              >
                <div className="flex items-center space-x-4 flex-1">
                  <div className="flex items-center gap-2">
                    <div className="text-2xl font-bold text-purple-400 w-8 text-center">
                      #{track.position}
                    </div>
                    {getMovementIcon(track.movement || 0)}
                  </div>
                  
                  <img 
                    src={track.image_url} 
                    alt={track.name}
                    className="h-12 w-12 rounded object-cover group-hover:scale-105 transition-transform"
                  />
                  
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-white truncate group-hover:text-purple-300 transition-colors">
                      {track.name}
                    </h4>
                    <p className="text-sm text-slate-300 truncate">{track.artist_name}</p>
                    <div className="flex items-center gap-4 mt-1">
                      {track.streams && (
                        <p className="text-xs text-slate-400">
                          {formatNumber(track.streams)} streams
                        </p>
                      )}
                      {track.weeks_on_chart && (
                        <p className="text-xs text-slate-400">
                          {track.weeks_on_chart} weeks on chart
                        </p>
                      )}
                      {track.peak_position && track.peak_position !== track.position && (
                        <p className="text-xs text-slate-400">
                          Peak: #{track.peak_position}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {track.movement !== 0 && (
                    <Badge 
                      className={`text-xs border ${getMovementColor(track.movement || 0)}`}
                    >
                      {track.movement > 0 ? `+${track.movement}` : track.movement}
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredCharts.length === 0 && charts.length === 0 && (
          <div className="text-center py-8 text-slate-400">
            <Music className="h-12 w-12 mx-auto mb-4 text-slate-500" />
            <p>No chart data available for this platform and country.</p>
            <p className="text-sm mt-2">Try selecting a different platform or region.</p>
          </div>
        )}

        {/* No Search Results */}
        {!loading && !error && filteredCharts.length === 0 && charts.length > 0 && searchTerm && (
          <div className="text-center py-8 text-slate-400">
            <Search className="h-12 w-12 mx-auto mb-4 text-slate-500" />
            <p>No tracks found matching "{searchTerm}"</p>
            <Button 
              onClick={() => handleSearch("")}
              variant="outline"
              size="sm"
              className="mt-2 border-slate-600 text-slate-300 hover:bg-slate-700"
            >
              Clear Search
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default EnhancedGlobalChartsExplorer;

