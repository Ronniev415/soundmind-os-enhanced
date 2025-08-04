import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

interface PlaylistAnalyticsDashboardProps {
  artistId: string;
}

interface Playlist {
  playlist_id: string;
  playlist_name: string;
  followers: number;
  platform: string;
  curator?: string;
  position?: number;
  added_date?: string;
  removed_date?: string;
  image_url?: string;
}

const PlaylistAnalyticsDashboard = ({ artistId }: PlaylistAnalyticsDashboardProps) => {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState("followers");

  const fetchPlaylistData = async () => {
    if (!artistId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      // Use correct ChartMetric playlist endpoint
      const { data, error: apiError } = await supabase.functions.invoke('chartmetric-api', {
        body: { endpoint: `/artist/${artistId}/playlists?limit=100` }
      });
      
      if (apiError) {
        throw new Error(apiError.message || 'API request failed');
      }

      if (!data) {
        throw new Error('No data received from ChartMetric API');
      }

      // Handle ChartMetric response structure
      let playlistsArray = [];
      if (data.obj && Array.isArray(data.obj)) {
        playlistsArray = data.obj;
      } else if (Array.isArray(data)) {
        playlistsArray = data;
      } else if (data.playlists && Array.isArray(data.playlists)) {
        playlistsArray = data.playlists;
      } else {
        console.warn('No playlist data found in response:', data);
        setPlaylists([]);
        return;
      }

      const processedPlaylists: Playlist[] = playlistsArray.map((playlist: any) => ({
        playlist_id: playlist.cm_playlist || playlist.id || playlist.playlist_id,
        playlist_name: playlist.name || playlist.playlist_name || 'Unknown Playlist',
        followers: playlist.followers || 0,
        platform: playlist.platform || 'spotify',
        curator: playlist.curator,
        position: playlist.position,
        added_date: playlist.added_date,
        removed_date: playlist.removed_date,
        image_url: playlist.image_url
      }));
      
      setPlaylists(processedPlaylists);
    } catch (error) {
      console.error('Failed to fetch playlist data:', error);
      setError('Failed to load playlist data. Please try again.');
      setPlaylists([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlaylistData();
  }, [artistId]);

  // Calculate metrics
  const totalReach = playlists.reduce((sum, playlist) => sum + (playlist.followers || 0), 0);
  const avgPlaylistSize = playlists.length > 0 ? Math.round(totalReach / playlists.length) : 0;

  // Sort playlists
  const sortedPlaylists = [...playlists].sort((a, b) => {
    switch (sortBy) {
      case 'followers':
        return (b.followers || 0) - (a.followers || 0);
      case 'name':
        return a.playlist_name.localeCompare(b.playlist_name);
      case 'added_date':
        return new Date(b.added_date || 0).getTime() - new Date(a.added_date || 0).getTime();
      default:
        return 0;
    }
  });

  const formatNumber = (num: number) => {
    if (num >= 1000000000) {
      return `${(num / 1000000000).toFixed(1)}B`;
    }
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    }
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
  };

  const getPlatformColor = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'spotify': return 'bg-green-500 text-white';
      case 'apple music': return 'bg-slate-800 text-white';
      case 'youtube music': return 'bg-red-500 text-white';
      case 'deezer': return 'bg-orange-500 text-white';
      default: return 'bg-purple-500 text-white';
    }
  };

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-purple-600 border-purple-500">
          <CardContent className="p-4 text-white">
            <h3 className="text-sm font-medium opacity-90">Total Playlists</h3>
            <p className="text-3xl font-bold">{playlists.length}</p>
          </CardContent>
        </Card>
        
        <Card className="bg-pink-600 border-pink-500">
          <CardContent className="p-4 text-white">
            <h3 className="text-sm font-medium opacity-90">Total Reach</h3>
            <p className="text-3xl font-bold">{formatNumber(totalReach)}</p>
          </CardContent>
        </Card>
        
        <Card className="bg-indigo-600 border-indigo-500">
          <CardContent className="p-4 text-white">
            <h3 className="text-sm font-medium opacity-90">Avg. Playlist Size</h3>
            <p className="text-3xl font-bold">{formatNumber(avgPlaylistSize)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Playlist Details */}
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white">Playlist Placements</CardTitle>
          <CardDescription className="text-slate-400">
            Active playlist placements and performance
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-white">Playlist Details</h3>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-48 bg-slate-700 border-slate-600 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-700 border-slate-600">
                  <SelectItem value="followers" className="text-white focus:bg-slate-600">Sort by Followers</SelectItem>
                  <SelectItem value="name" className="text-white focus:bg-slate-600">Sort by Name</SelectItem>
                  <SelectItem value="added_date" className="text-white focus:bg-slate-600">Sort by Date Added</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {error && (
              <div className="text-center py-8 text-red-400">
                <p>{error}</p>
                <Button 
                  onClick={fetchPlaylistData}
                  className="mt-2 bg-purple-600 hover:bg-purple-700"
                >
                  Try Again
                </Button>
              </div>
            )}

            {loading ? (
              <div className="space-y-4">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="bg-slate-700 border-slate-600">
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-4">
                        <Skeleton className="h-12 w-12 rounded bg-slate-600" />
                        <div className="space-y-2 flex-1">
                          <Skeleton className="h-4 w-48 bg-slate-600" />
                          <Skeleton className="h-3 w-32 bg-slate-600" />
                        </div>
                        <Skeleton className="h-8 w-20 bg-slate-600" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : sortedPlaylists.length > 0 ? (
              <div className="space-y-4">
                {sortedPlaylists.map((playlist) => {
                  const maxFollowers = Math.max(...sortedPlaylists.map(p => p.followers || 0));
                  const progressValue = maxFollowers > 0 ? (playlist.followers / maxFollowers) * 100 : 0;
                  
                  return (
                    <Card key={playlist.playlist_id} className="bg-slate-700 border-slate-600">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-3 flex-1">
                            {playlist.image_url && (
                              <img 
                                src={playlist.image_url} 
                                alt={playlist.playlist_name}
                                className="w-12 h-12 rounded object-cover"
                              />
                            )}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center space-x-3 mb-2">
                                <h4 className="font-medium text-white truncate">{playlist.playlist_name}</h4>
                                <Badge 
                                  variant="outline" 
                                  className={`text-xs ${getPlatformColor(playlist.platform)}`}
                                >
                                  {playlist.platform}
                                </Badge>
                                {playlist.removed_date && (
                                  <Badge variant="destructive" className="text-xs">
                                    Removed
                                  </Badge>
                                )}
                              </div>
                              
                              <div className="space-y-1 text-sm text-slate-300">
                                <p>{formatNumber(playlist.followers)} followers</p>
                                {playlist.position && <p>Position #{playlist.position}</p>}
                                {playlist.curator && <p>By {playlist.curator}</p>}
                                {playlist.added_date && (
                                  <p className="text-xs text-slate-400">
                                    Added {new Date(playlist.added_date).toLocaleDateString()}
                                  </p>
                                )}
                              </div>
                              
                              <div className="mt-3">
                                <Progress 
                                  value={progressValue} 
                                  className="h-2 bg-slate-600"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : !error ? (
              <div className="text-center py-8 text-slate-400">
                <p>No playlist data available for this artist.</p>
              </div>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PlaylistAnalyticsDashboard;