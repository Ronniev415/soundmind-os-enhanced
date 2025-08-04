import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { TrendingUp, TrendingDown, DollarSign, Users, Music } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface AdvancedAnalyticsProps {
  artistId: string;
}

interface StreamingStats {
  platform: string;
  streams: number;
  revenue_estimate: number;
  growth_rate: number;
  market_share: number;
}

interface TrackPerformance {
  track_id: string;
  track_name: string;
  total_streams: number;
  revenue_estimate: number;
  playlist_reach: number;
  performance_score: number;
}

const AdvancedAnalytics = ({ artistId }: AdvancedAnalyticsProps) => {
  const [streamingStats, setStreamingStats] = useState<StreamingStats[]>([]);
  const [trackPerformance, setTrackPerformance] = useState<TrackPerformance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalStreams, setTotalStreams] = useState(0);

  const fetchAdvancedAnalytics = async () => {
    if (!artistId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const [streamingRes, tracksRes] = await Promise.all([
        supabase.functions.invoke('chartmetric-api', {
          body: { endpoint: `/artist/${artistId}/streaming-stats` }
        }),
        supabase.functions.invoke('chartmetric-api', {
          body: { endpoint: `/artist/${artistId}/tracks` }
        })
      ]);

      // Process streaming stats
      if (streamingRes.data?.platforms) {
        const processedStreaming = streamingRes.data.platforms.map((platform: any) => ({
          platform: platform.platform || platform.name,
          streams: platform.streams || 0,
          revenue_estimate: platform.revenue_estimate || (platform.streams * 0.003), // Rough estimate
          growth_rate: platform.growth_rate || 0,
          market_share: platform.market_share || 0
        }));
        setStreamingStats(processedStreaming);
        
        const totalRev = processedStreaming.reduce((sum: number, p: StreamingStats) => sum + p.revenue_estimate, 0);
        const totalStr = processedStreaming.reduce((sum: number, p: StreamingStats) => sum + p.streams, 0);
        setTotalRevenue(totalRev);
        setTotalStreams(totalStr);
      }

      // Process track performance
      if (tracksRes.data?.tracks) {
        const processedTracks = tracksRes.data.tracks.slice(0, 10).map((track: any) => ({
          track_id: track.id,
          track_name: track.name || 'Unknown Track',
          total_streams: track.streams || 0,
          revenue_estimate: (track.streams || 0) * 0.003, // Rough estimate
          playlist_reach: track.playlist_reach || 0,
          performance_score: calculatePerformanceScore(track)
        }));
        setTrackPerformance(processedTracks);
      }
    } catch (error) {
      console.error('Failed to fetch advanced analytics:', error);
      setError('Failed to load analytics data. Please try again.');
      setStreamingStats([]);
      setTrackPerformance([]);
    } finally {
      setLoading(false);
    }
  };

  const calculatePerformanceScore = (track: any) => {
    // Simple performance scoring algorithm
    const streams = track.streams || 0;
    const playlistReach = track.playlist_reach || 0;
    const saves = track.saves || 0;
    
    return Math.min(100, (streams / 1000000) * 30 + (playlistReach / 10000) * 40 + (saves / 1000) * 30);
  };

  useEffect(() => {
    fetchAdvancedAnalytics();
  }, [artistId]);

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

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getPlatformColor = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'spotify': return 'bg-green-500';
      case 'apple music': return 'bg-slate-800';
      case 'youtube': return 'bg-red-500';
      case 'deezer': return 'bg-orange-500';
      default: return 'bg-purple-500';
    }
  };

  return (
    <div className="space-y-6">
      {/* Revenue Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-green-600 border-green-500">
          <CardContent className="p-4 text-white">
            <div className="flex items-center space-x-2">
              <DollarSign className="w-5 h-5" />
              <h3 className="text-sm font-medium opacity-90">Est. Revenue</h3>
            </div>
            <p className="text-3xl font-bold">{formatCurrency(totalRevenue)}</p>
          </CardContent>
        </Card>
        
        <Card className="bg-blue-600 border-blue-500">
          <CardContent className="p-4 text-white">
            <div className="flex items-center space-x-2">
              <Music className="w-5 h-5" />
              <h3 className="text-sm font-medium opacity-90">Total Streams</h3>
            </div>
            <p className="text-3xl font-bold">{formatNumber(totalStreams)}</p>
          </CardContent>
        </Card>
        
        <Card className="bg-purple-600 border-purple-500">
          <CardContent className="p-4 text-white">
            <div className="flex items-center space-x-2">
              <Users className="w-5 h-5" />
              <h3 className="text-sm font-medium opacity-90">Platforms</h3>
            </div>
            <p className="text-3xl font-bold">{streamingStats.length}</p>
          </CardContent>
        </Card>
        
        <Card className="bg-indigo-600 border-indigo-500">
          <CardContent className="p-4 text-white">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5" />
              <h3 className="text-sm font-medium opacity-90">Avg Growth</h3>
            </div>
            <p className="text-3xl font-bold">
              {streamingStats.length > 0 
                ? (streamingStats.reduce((sum, p) => sum + p.growth_rate, 0) / streamingStats.length).toFixed(1)
                : '0'
              }%
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Platform Analytics */}
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white">Platform Performance</CardTitle>
          <CardDescription className="text-slate-400">
            Revenue and streaming breakdown by platform
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="text-center py-8 text-red-400">
              <p>{error}</p>
              <Button 
                onClick={fetchAdvancedAnalytics}
                className="mt-2 bg-purple-600 hover:bg-purple-700"
              >
                Try Again
              </Button>
            </div>
          )}

          {loading ? (
            <div className="space-y-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="p-4 bg-slate-700 rounded-lg">
                  <div className="flex justify-between items-start mb-3">
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-24 bg-slate-600" />
                      <Skeleton className="h-6 w-32 bg-slate-600" />
                    </div>
                    <Skeleton className="h-8 w-16 bg-slate-600" />
                  </div>
                  <Skeleton className="h-2 w-full bg-slate-600" />
                </div>
              ))}
            </div>
          ) : streamingStats.length > 0 ? (
            <div className="space-y-4">
              {streamingStats.map((platform) => (
                <div key={platform.platform} className="p-4 bg-slate-700 rounded-lg">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <div className="flex items-center space-x-2 mb-1">
                        <Badge className={`${getPlatformColor(platform.platform)} text-white text-xs`}>
                          {platform.platform}
                        </Badge>
                        {platform.growth_rate !== 0 && (
                          <span className={`text-sm flex items-center ${
                            platform.growth_rate > 0 ? 'text-green-400' : 'text-red-400'
                          }`}>
                            {platform.growth_rate > 0 ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
                            {Math.abs(platform.growth_rate).toFixed(1)}%
                          </span>
                        )}
                      </div>
                      <p className="text-white font-medium">{formatNumber(platform.streams)} streams</p>
                      <p className="text-sm text-slate-300">{formatCurrency(platform.revenue_estimate)} estimated revenue</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-slate-400">Market Share</p>
                      <p className="text-lg font-bold text-purple-400">{platform.market_share.toFixed(1)}%</p>
                    </div>
                  </div>
                  <Progress value={platform.market_share} className="h-2" />
                </div>
              ))}
            </div>
          ) : !error ? (
            <div className="text-center py-8 text-slate-400">
              <p>No platform analytics available for this artist.</p>
            </div>
          ) : null}
        </CardContent>
      </Card>

      {/* Track Performance */}
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white">Top Track Performance</CardTitle>
          <CardDescription className="text-slate-400">
            Individual track analytics and performance scoring
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex justify-between items-center p-3 bg-slate-700 rounded-lg">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-32 bg-slate-600" />
                    <Skeleton className="h-3 w-24 bg-slate-600" />
                  </div>
                  <Skeleton className="h-6 w-16 bg-slate-600" />
                </div>
              ))}
            </div>
          ) : trackPerformance.length > 0 ? (
            <div className="space-y-3">
              {trackPerformance.map((track) => (
                <div 
                  key={track.track_id} 
                  className="flex justify-between items-center p-3 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors"
                >
                  <div className="flex-1">
                    <h4 className="font-medium text-white truncate">{track.track_name}</h4>
                    <div className="flex items-center space-x-4 text-sm text-slate-300">
                      <span>{formatNumber(track.total_streams)} streams</span>
                      <span>{formatCurrency(track.revenue_estimate)} revenue</span>
                      {track.playlist_reach > 0 && (
                        <span>{formatNumber(track.playlist_reach)} playlist reach</span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-400">Performance Score</p>
                    <p className="text-lg font-bold text-purple-400">{track.performance_score.toFixed(0)}/100</p>
                  </div>
                </div>
              ))}
            </div>
          ) : !error ? (
            <div className="text-center py-8 text-slate-400">
              <p>No track performance data available for this artist.</p>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdvancedAnalytics;