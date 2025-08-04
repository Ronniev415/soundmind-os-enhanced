
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import useChartMetricAPI from "@/hooks/useChartMetric";
import { processChartData } from "@/utils/chartMetricUtils";

interface ChartPositionsWidgetProps {
  artistId: string;
}

interface ChartPosition {
  chart_name: string;
  country?: string;
  position: number;
  movement?: number;
  track_name?: string;
  platform: string;
  peak_position?: number;
  weeks_on_chart?: number;
}

const ChartPositionsWidget = ({ artistId }: ChartPositionsWidgetProps) => {
  const { data: artistData } = useChartMetricAPI(
    `/artist/${artistId}`,
    !!artistId,
    60 * 60 * 1000 // 1 hour cache for artist data
  );

  const { data: tracksData, isLoading, error } = useChartMetricAPI(
    `/artist/${artistId}/tracks`,
    !!artistId,
    5 * 60 * 1000 // 5 minute cache
  );

  const getMovementIcon = (movement: number) => {
    if (movement > 0) return <TrendingUp className="w-4 h-4 text-green-400" />;
    if (movement < 0) return <TrendingDown className="w-4 h-4 text-red-400" />;
    return <Minus className="w-4 h-4 text-slate-400" />;
  };

  const getMovementColor = (movement: number) => {
    if (movement > 0) return "text-green-400";
    if (movement < 0) return "text-red-400";
    return "text-slate-400";
  };

  const getPlatformColor = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'spotify': return 'bg-green-500';
      case 'apple music': return 'bg-slate-800';
      case 'billboard': return 'bg-yellow-500';
      case 'uk singles chart': return 'bg-blue-500';
      case 'youtube': return 'bg-red-500';
      default: return 'bg-purple-500';
    }
  };

  if (isLoading) {
    return (
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white">Chart Positions</CardTitle>
          <CardDescription className="text-slate-400">Current chart performance</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="animate-pulse p-3 bg-slate-700 rounded">
                <div className="flex justify-between items-center">
                  <div className="space-y-2">
                    <div className="h-4 bg-slate-600 rounded w-32"></div>
                    <div className="h-3 bg-slate-600 rounded w-24"></div>
                  </div>
                  <div className="h-8 w-12 bg-slate-600 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !tracksData) {
    return (
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white">Chart Positions</CardTitle>
          <CardDescription className="text-slate-400">Current chart performance</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="p-6 text-center">
            <p className="text-slate-400">
              {error?.message || 'No chart data available for this artist'}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Process chart data using utility function
  const charts = tracksData && artistData ? processChartData(tracksData) : [];

  if (!charts || charts.length === 0) {
    return (
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white">Chart Positions</CardTitle>
          <CardDescription className="text-slate-400">Current chart performance</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="p-6 text-center">
            <p className="text-slate-400">No current chart positions found</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-slate-800 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white">Chart Positions</CardTitle>
        <CardDescription className="text-slate-400">
          Current chart performance across platforms
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {charts.slice(0, 10).map((chart: ChartPosition, index: number) => (
            <div 
              key={`${chart.chart_name}-${chart.country}-${index}`} 
              className="flex justify-between items-center p-3 bg-slate-700/50 rounded-lg hover:bg-slate-700 transition-colors"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`px-2 py-1 text-xs rounded text-white ${getPlatformColor(chart.platform)}`}>
                    {chart.platform}
                  </span>
                  <p className="font-medium text-white">{chart.chart_name}</p>
                </div>
                {chart.country && (
                  <p className="text-sm text-slate-400">{chart.country}</p>
                )}
                {chart.track_name && (
                  <p className="text-xs text-slate-500 mt-1">{chart.track_name}</p>
                )}
                {chart.weeks_on_chart && (
                  <p className="text-xs text-slate-500">
                    {chart.weeks_on_chart} weeks on chart
                  </p>
                )}
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-purple-400">#{chart.position}</p>
                {chart.peak_position && chart.peak_position !== chart.position && (
                  <p className="text-xs text-slate-500">Peak: #{chart.peak_position}</p>
                )}
                {chart.movement !== undefined && (
                  <div className="flex items-center justify-end gap-1 mt-1">
                    {getMovementIcon(chart.movement)}
                    <span className={`text-sm ${getMovementColor(chart.movement)}`}>
                      {chart.movement === 0 ? '--' : Math.abs(chart.movement)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default ChartPositionsWidget;
