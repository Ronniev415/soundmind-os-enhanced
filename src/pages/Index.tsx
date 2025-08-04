
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import ArtistProfileHeader from "@/components/widgets/ArtistProfileHeader";
import PlatformStatsGrid from "@/components/widgets/PlatformStatsGrid";
import ChartPositionsWidget from "@/components/widgets/ChartPositionsWidget";
import GlobalChartsExplorer from "@/components/widgets/GlobalChartsExplorer";
import PlaylistAnalyticsDashboard from "@/components/widgets/PlaylistAnalyticsDashboard";
import FixedGeographicAnalytics from "@/components/widgets/FixedGeographicAnalytics";
import AdvancedAnalytics from "@/components/widgets/AdvancedAnalytics";
import { supabase } from "@/integrations/supabase/client";

const Index = () => {
  const [selectedArtist, setSelectedArtist] = useState("206557"); // Default to first artist
  const [artists, setArtists] = useState<Array<{ id: string; name: string }>>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<Array<{ id: string; name: string; image_url?: string }>>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingNames, setIsLoadingNames] = useState(true);

  // Curated list of popular artist IDs (verified from logs)
  const POPULAR_ARTIST_IDS = [
    "206557", // BTS
    "259328", // Taylor Swift  
    "344497", // Le Mirage du Maghreb
    "1118",   // Drake
    "5",      // Ed Sheeran
    "8245",   // Billie Eilish
    "42",     // Ariana Grande
    "1092",   // Post Malone
  ];

  // Fetch real artist names for popular artists
  const fetchArtistNames = async () => {
    try {
      const artistPromises = POPULAR_ARTIST_IDS.map(async (id) => {
        try {
          const { data } = await supabase.functions.invoke('chartmetric-api', {
            body: { endpoint: `/artist/${id}` }
          });
          return { id, name: data?.name || `Artist ${id}` };
        } catch (error) {
          console.error(`Failed to fetch artist ${id}:`, error);
          return { id, name: `Artist ${id}` };
        }
      });

      const resolvedArtists = await Promise.all(artistPromises);
      setArtists(resolvedArtists);
    } catch (error) {
      console.error('Failed to fetch artist names:', error);
      // Fallback to basic names
      setArtists(POPULAR_ARTIST_IDS.map(id => ({ id, name: `Artist ${id}` })));
    } finally {
      setIsLoadingNames(false);
    }
  };

  // Search for artists
  const searchArtists = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    
    setIsLoading(true);
    try {
      // Try the search endpoint first
      const { data, error } = await supabase.functions.invoke('chartmetric-api', {
        body: { endpoint: `/artist/search?q=${encodeURIComponent(query)}&limit=10` }
      });
      
      if (data && !error) {
        // Handle different response structures
        let artists = [];
        if (data.obj && Array.isArray(data.obj)) {
          artists = data.obj;
        } else if (Array.isArray(data)) {
          artists = data;
        } else if (data.artists && Array.isArray(data.artists)) {
          artists = data.artists;
        }
        
        const processedResults = artists.slice(0, 10).map((artist: any) => ({
          id: artist.cm_artist || artist.id || artist.artist_id,
          name: artist.name || artist.artist_name || 'Unknown Artist',
          image_url: artist.image_url || artist.artwork_url
        }));
        
        setSearchResults(processedResults);
      } else {
        // If search endpoint doesn't work, show message
        console.warn('Artist search endpoint not available');
        setSearchResults([]);
      }
    } catch (error) {
      console.error('Artist search failed:', error);
      setSearchResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchArtistNames();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">
              ChartMetric Pro
            </h1>
            <p className="text-purple-200 text-lg">
              Real-time music industry analytics powered by ChartMetric API
            </p>
          </div>
          
          {/* Artist Selector and Search */}
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-4 space-y-4">
            <div>
              <label className="text-white text-sm font-medium mb-2 block">Popular Artists</label>
              <Select value={selectedArtist} onValueChange={setSelectedArtist} disabled={isLoadingNames}>
                <SelectTrigger className="w-64 bg-slate-700 border-slate-600 text-white">
                  <SelectValue placeholder={isLoadingNames ? "Loading..." : "Choose artist"} />
                </SelectTrigger>
                <SelectContent className="bg-slate-700 border-slate-600">
                  {artists.map(artist => (
                    <SelectItem 
                      key={artist.id} 
                      value={artist.id} 
                      className="text-white focus:bg-slate-600"
                    >
                      {artist.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-white text-sm font-medium mb-2 block">Search Any Artist</label>
              <div className="flex gap-2">
                <Input
                  placeholder="Search for any artist..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && searchArtists(searchTerm)}
                  className="bg-slate-700 border-slate-600 text-white placeholder-slate-400"
                />
                <Button 
                  onClick={() => searchArtists(searchTerm)}
                  disabled={isLoading}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  {isLoading ? "..." : "Search"}
                </Button>
              </div>
              
              {searchResults.length > 0 && (
                <div className="mt-2 max-h-40 overflow-y-auto border border-slate-600 rounded bg-slate-700">
                  {searchResults.map(artist => (
                    <button
                      key={artist.id}
                      onClick={() => {
                        setSelectedArtist(artist.id);
                        setSearchResults([]);
                        setSearchTerm("");
                      }}
                      className="w-full flex items-center space-x-3 p-3 hover:bg-slate-600 text-left"
                    >
                      {artist.image_url && (
                        <img src={artist.image_url} alt={artist.name} className="w-8 h-8 rounded-full" />
                      )}
                      <span className="text-white truncate">{artist.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Artist Profile */}
        <div className="mb-8">
          <ArtistProfileHeader artistId={selectedArtist} />
        </div>

        {/* Platform Stats */}
        <div className="mb-8">
          <PlatformStatsGrid artistId={selectedArtist} />
        </div>

        {/* Main Dashboard Tabs */}
        <Tabs defaultValue="charts" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-slate-800 border-slate-700">
            <TabsTrigger 
              value="charts" 
              className="data-[state=active]:bg-purple-600 data-[state=active]:text-white text-slate-300"
            >
              Charts
            </TabsTrigger>
            <TabsTrigger 
              value="playlists"
              className="data-[state=active]:bg-purple-600 data-[state=active]:text-white text-slate-300"
            >
              Playlists
            </TabsTrigger>
            <TabsTrigger 
              value="markets"
              className="data-[state=active]:bg-purple-600 data-[state=active]:text-white text-slate-300"
            >
              Markets
            </TabsTrigger>
            <TabsTrigger 
              value="analytics"
              className="data-[state=active]:bg-purple-600 data-[state=active]:text-white text-slate-300"
            >
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="charts" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ChartPositionsWidget artistId={selectedArtist} />
              <GlobalChartsExplorer />
            </div>
          </TabsContent>

          <TabsContent value="playlists">
            <PlaylistAnalyticsDashboard artistId={selectedArtist} />
          </TabsContent>

          <TabsContent value="markets">
            <FixedGeographicAnalytics artistId={selectedArtist} />
          </TabsContent>

          <TabsContent value="analytics">
            <AdvancedAnalytics artistId={selectedArtist} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Index;
