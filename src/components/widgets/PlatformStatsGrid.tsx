
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, TrendingDown } from "lucide-react";
import useChartMetricAPI from "@/hooks/useChartMetric";
import { processPlatformStats, formatNumber } from "@/utils/chartMetricUtils";

interface PlatformStatsGridProps {
  artistId: string;
}

interface PlatformStat {
  platform: string;
  name: string;
  color: string;
  icon: string;
  followers?: number;
  monthly_listeners?: number;
  growth_rate?: number;
  verified?: boolean;
}

const PlatformStatsGrid = ({ artistId }: PlatformStatsGridProps) => {
  // Fetch stats for multiple platforms
  const { data: spotifyStats, isLoading: spotifyLoading } = useChartMetricAPI(`/api/artist/${artistId}/stat/spotify`, true, 15 * 60 * 1000); // 15 min cache
  const { data: youtubeStats, isLoading: youtubeLoading } = useChartMetricAPI(`/api/artist/${artistId}/stat/youtube_channel`, true, 15 * 60 * 1000);
  const { data: instagramStats, isLoading: instagramLoading } = useChartMetricAPI(`/api/artist/${artistId}/stat/instagram`, true, 15 * 60 * 1000);
  const { data: tiktokStats, isLoading: tiktokLoading } = useChartMetricAPI(`/api/artist/${artistId}/stat/tiktok`, true, 15 * 60 * 1000);

  const isLoading = spotifyLoading || youtubeLoading || instagramLoading || tiktokLoading;

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="bg-slate-800 border-slate-700">
            <CardContent className="p-4">
              <div className="animate-pulse space-y-3">
                <div className="h-4 bg-slate-600 rounded w-20"></div>
                <div className="h-8 bg-slate-600 rounded w-24"></div>
                <div className="h-4 bg-slate-600 rounded w-16"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  // Process platform data using utility functions
  const spotifyProcessed = processPlatformStats(spotifyStats, 'spotify');
  const youtubeProcessed = processPlatformStats(youtubeStats, 'youtube');
  const instagramProcessed = processPlatformStats(instagramStats, 'instagram');
  const tiktokProcessed = processPlatformStats(tiktokStats, 'tiktok');

  const stats: PlatformStat[] = [
    {
      platform: "spotify",
      name: "Spotify",
      color: "bg-green-500",
      icon: "🎵",
      followers: spotifyProcessed?.followers,
      monthly_listeners: spotifyProcessed?.monthlyListeners,
      growth_rate: spotifyProcessed?.growthRate || 0,
      verified: true,
    },
    {
      platform: "youtube",
      name: "YouTube",
      color: "bg-red-500",
      icon: "📺",
      followers: youtubeProcessed?.followers,
      growth_rate: youtubeProcessed?.growthRate || 0,
      verified: true,
    },
    {
      platform: "instagram",
      name: "Instagram",
      color: "bg-gradient-to-br from-purple-500 to-pink-500",
      icon: "📸",
      followers: instagramProcessed?.followers,
      growth_rate: instagramProcessed?.growthRate || 0,
      verified: true,
    },
    {
      platform: "tiktok",
      name: "TikTok",
      color: "bg-black",
      icon: "🎬",
      followers: tiktokProcessed?.followers,
      growth_rate: tiktokProcessed?.growthRate || 0,
      verified: false,
    },
  ].filter(stat => stat.followers && stat.followers > 0); // Only show platforms with data

  if (stats.length === 0) {
    return (
      <div className="grid grid-cols-1 gap-4">
        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="p-6 text-center">
            <p className="text-slate-400">No platform statistics available for this artist</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <Card key={stat.platform} className="bg-slate-800 border-slate-700 hover:border-purple-500 transition-colors">
          <CardContent className="p-4">
            <div className={`${stat.color} p-3 rounded-lg text-white mb-3`}>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{stat.name}</span>
                <span className="text-lg">{stat.icon}</span>
              </div>
              <div className="mt-2">
                <p className="text-2xl font-bold">
                  {formatNumber(stat.monthly_listeners || stat.followers!)}
                </p>
                <p className="text-sm opacity-80">
                  {stat.monthly_listeners ? "Monthly Listeners" : "Followers"}
                </p>
                {stat.monthly_listeners && stat.followers && (
                  <p className="text-sm mt-1">
                    {formatNumber(stat.followers)} followers
                  </p>
                )}
              </div>
            </div>
            
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center space-x-1">
                {stat.growth_rate! > 0 ? (
                  <TrendingUp className="w-4 h-4 text-green-400" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-red-400" />
                )}
                <span className={stat.growth_rate! > 0 ? "text-green-400" : "text-red-400"}>
                  {Math.abs(stat.growth_rate!).toFixed(1)}%
                </span>
              </div>
              {stat.verified && (
                <div className="bg-blue-500 rounded-full p-1">
                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default PlatformStatsGrid;
