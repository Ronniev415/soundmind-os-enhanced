import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { formatNumber } from "@/utils/chartMetricUtils";
import { MapPin, Globe, TrendingUp, Users, Target, RefreshCw } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

interface GeographicAnalyticsProps {
  artistId: string;
}

interface CityData {
  city: string;
  country: string;
  country_code: string;
  fans: number;
  percentage: number;
  growth_rate?: number;
  rank: number;
}

interface CountryData {
  country: string;
  country_code: string;
  fans: number;
  percentage: number;
  streams?: number;
  growth_rate?: number;
  rank: number;
  market_size?: string;
}

interface MarketInsight {
  type: 'opportunity' | 'growth' | 'established';
  country: string;
  description: string;
  metric: string;
  value: number;
}

const EnhancedGeographicAnalytics = ({ artistId }: GeographicAnalyticsProps) => {
  const [cityData, setCityData] = useState<CityData[]>([]);
  const [countryData, setCountryData] = useState<CountryData[]>([]);
  const [marketInsights, setMarketInsights] = useState<MarketInsight[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMetric, setSelectedMetric] = useState("fans");
  const [selectedRegion, setSelectedRegion] = useState("all");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const metricOptions = [
    { value: "fans", label: "Fan Count", icon: "👥" },
    { value: "streams", label: "Streams", icon: "🎵" },
    { value: "growth", label: "Growth Rate", icon: "📈" },
  ];

  const regionOptions = [
    { value: "all", label: "🌍 All Regions" },
    { value: "north_america", label: "🇺🇸 North America" },
    { value: "europe", label: "🇪🇺 Europe" },
    { value: "asia", label: "🌏 Asia" },
    { value: "latin_america", label: "🌎 Latin America" },
    { value: "oceania", label: "🇦🇺 Oceania" },
  ];

  const COLORS = ['#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#6366f1', '#ec4899', '#84cc16'];

  const fetchGeographicData = async () => {
    if (!artistId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      // Fetch city-level fan metrics
      const cityResponse = await supabase.functions.invoke('chartmetric-api', {
        body: { endpoint: `/artist/${artistId}/cities?limit=50` }
      });

      // Fetch country-level fan metrics
      const countryResponse = await supabase.functions.invoke('chartmetric-api', {
        body: { endpoint: `/artist/${artistId}/countries?limit=30` }
      });

      // Fetch fan metrics for additional insights
      const fanMetricsResponse = await supabase.functions.invoke('chartmetric-api', {
        body: { endpoint: `/artist/${artistId}/fan-metrics` }
      });

      // Process city data
      if (cityResponse.data?.cities) {
        const processedCities: CityData[] = cityResponse.data.cities.map((city: any, index: number) => ({
          city: city.city || city.name,
          country: city.country,
          country_code: city.country_code || city.code,
          fans: city.fans || city.fan_count || 0,
          percentage: city.percentage || ((city.fans || 0) / (cityResponse.data.total_fans || 1)) * 100,
          growth_rate: city.growth_rate || city.monthly_growth,
          rank: index + 1
        }));
        setCityData(processedCities);
      }

      // Process country data
      if (countryResponse.data?.countries) {
        const processedCountries: CountryData[] = countryResponse.data.countries.map((country: any, index: number) => ({
          country: country.country || country.name,
          country_code: country.country_code || country.code,
          fans: country.fans || country.fan_count || 0,
          percentage: country.percentage || ((country.fans || 0) / (countryResponse.data.total_fans || 1)) * 100,
          streams: country.streams || country.total_streams,
          growth_rate: country.growth_rate || country.monthly_growth,
          rank: index + 1,
          market_size: getMarketSize(country.fans || 0)
        }));
        setCountryData(processedCountries);
        
        // Generate market insights
        generateMarketInsights(processedCountries);
      }

      setLastUpdated(new Date());
    } catch (error) {
      console.error('Failed to fetch geographic data:', error);
      setError('Failed to load geographic analytics. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getMarketSize = (fans: number): string => {
    if (fans > 1000000) return "Major";
    if (fans > 100000) return "Large";
    if (fans > 10000) return "Medium";
    return "Small";
  };

  const generateMarketInsights = (countries: CountryData[]) => {
    const insights: MarketInsight[] = [];

    // Find growth opportunities
    const growthMarkets = countries.filter(c => (c.growth_rate || 0) > 20 && c.fans > 5000);
    if (growthMarkets.length > 0) {
      const topGrowth = growthMarkets[0];
      insights.push({
        type: 'growth',
        country: topGrowth.country,
        description: 'Fastest growing market with significant fan base',
        metric: 'Growth Rate',
        value: topGrowth.growth_rate || 0
      });
    }

    // Find untapped opportunities
    const opportunities = countries.filter(c => c.fans < 50000 && (c.growth_rate || 0) > 10);
    if (opportunities.length > 0) {
      const topOpportunity = opportunities[0];
      insights.push({
        type: 'opportunity',
        country: topOpportunity.country,
        description: 'Emerging market with growth potential',
        metric: 'Fan Count',
        value: topOpportunity.fans
      });
    }

    // Find established markets
    const established = countries.filter(c => c.fans > 500000);
    if (established.length > 0) {
      const topEstablished = established[0];
      insights.push({
        type: 'established',
        country: topEstablished.country,
        description: 'Strong established market for touring',
        metric: 'Fan Count',
        value: topEstablished.fans
      });
    }

    setMarketInsights(insights);
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'growth': return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'opportunity': return <Target className="h-4 w-4 text-yellow-500" />;
      case 'established': return <Users className="h-4 w-4 text-blue-500" />;
      default: return <Globe className="h-4 w-4" />;
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'growth': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'opportunity': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'established': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const filterDataByRegion = (data: CountryData[]) => {
    if (selectedRegion === "all") return data;
    
    const regionCountries = {
      north_america: ['US', 'CA', 'MX'],
      europe: ['GB', 'DE', 'FR', 'IT', 'ES', 'NL', 'SE', 'NO', 'DK', 'FI'],
      asia: ['JP', 'KR', 'CN', 'IN', 'TH', 'SG', 'MY', 'PH', 'ID', 'VN'],
      latin_america: ['BR', 'AR', 'CL', 'CO', 'PE', 'VE', 'UY'],
      oceania: ['AU', 'NZ']
    };

    const regionCodes = regionCountries[selectedRegion as keyof typeof regionCountries] || [];
    return data.filter(country => regionCodes.includes(country.country_code));
  };

  useEffect(() => {
    fetchGeographicData();
  }, [artistId]);

  const filteredCountryData = filterDataByRegion(countryData);
  const topCities = cityData.slice(0, 10);
  const topCountries = filteredCountryData.slice(0, 8);

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-white flex items-center gap-2">
                <Globe className="h-6 w-6 text-purple-400" />
                Geographic Analytics
              </CardTitle>
              <CardDescription className="text-slate-400">
                Fan distribution and market insights across regions
                {lastUpdated && (
                  <span className="block text-xs mt-1">
                    Last updated: {lastUpdated.toLocaleTimeString()}
                  </span>
                )}
              </CardDescription>
            </div>
            <Button 
              onClick={fetchGeographicData}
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-white text-sm font-medium mb-2 block">Metric</label>
              <Select value={selectedMetric} onValueChange={setSelectedMetric}>
                <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-700 border-slate-600">
                  {metricOptions.map(option => (
                    <SelectItem 
                      key={option.value} 
                      value={option.value}
                      className="text-white focus:bg-slate-600"
                    >
                      <div className="flex items-center gap-2">
                        <span>{option.icon}</span>
                        {option.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-white text-sm font-medium mb-2 block">Region</label>
              <Select value={selectedRegion} onValueChange={setSelectedRegion}>
                <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-700 border-slate-600">
                  {regionOptions.map(option => (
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
          </div>
        </CardContent>
      </Card>

      {/* Market Insights */}
      {!loading && marketInsights.length > 0 && (
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white text-lg">Market Insights</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {marketInsights.map((insight, index) => (
                <div key={index} className="p-4 bg-slate-700 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    {getInsightIcon(insight.type)}
                    <Badge className={`text-xs border ${getInsightColor(insight.type)}`}>
                      {insight.type.charAt(0).toUpperCase() + insight.type.slice(1)}
                    </Badge>
                  </div>
                  <h4 className="text-white font-medium">{insight.country}</h4>
                  <p className="text-slate-400 text-sm mb-2">{insight.description}</p>
                  <div className="text-purple-400 font-semibold">
                    {insight.metric}: {insight.metric === 'Growth Rate' ? `${insight.value}%` : formatNumber(insight.value)}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Analytics */}
      <Tabs defaultValue="countries" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 bg-slate-800 border-slate-700">
          <TabsTrigger 
            value="countries" 
            className="data-[state=active]:bg-purple-600 data-[state=active]:text-white text-slate-300"
          >
            Countries
          </TabsTrigger>
          <TabsTrigger 
            value="cities"
            className="data-[state=active]:bg-purple-600 data-[state=active]:text-white text-slate-300"
          >
            Cities
          </TabsTrigger>
          <TabsTrigger 
            value="distribution"
            className="data-[state=active]:bg-purple-600 data-[state=active]:text-white text-slate-300"
          >
            Distribution
          </TabsTrigger>
        </TabsList>

        <TabsContent value="countries">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Country Chart */}
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white text-lg">Top Countries by Fans</CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-4">
                    {[...Array(5)].map((_, i) => (
                      <Skeleton key={i} className="h-12 w-full bg-slate-600" />
                    ))}
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={topCountries}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="country_code" stroke="#9CA3AF" />
                      <YAxis stroke="#9CA3AF" tickFormatter={formatNumber} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#1F2937', 
                          border: '1px solid #374151',
                          borderRadius: '8px',
                          color: '#F9FAFB'
                        }}
                        formatter={(value: number) => [formatNumber(value), 'Fans']}
                      />
                      <Bar dataKey="fans" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            {/* Country List */}
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white text-lg">Country Rankings</CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-3">
                    {[...Array(8)].map((_, i) => (
                      <Skeleton key={i} className="h-16 w-full bg-slate-600" />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3 max-h-80 overflow-y-auto">
                    {topCountries.map((country) => (
                      <div key={country.country_code} className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="text-lg font-bold text-purple-400 w-6">
                            #{country.rank}
                          </div>
                          <div>
                            <h4 className="text-white font-medium">{country.country}</h4>
                            <div className="flex items-center gap-2 text-sm text-slate-400">
                              <span>{formatNumber(country.fans)} fans</span>
                              <span>•</span>
                              <span>{country.percentage.toFixed(1)}%</span>
                              {country.market_size && (
                                <>
                                  <span>•</span>
                                  <Badge variant="outline" className="text-xs">
                                    {country.market_size}
                                  </Badge>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                        {country.growth_rate && (
                          <div className="text-right">
                            <div className={`text-sm font-medium ${country.growth_rate > 0 ? 'text-green-400' : 'text-red-400'}`}>
                              {country.growth_rate > 0 ? '+' : ''}{country.growth_rate.toFixed(1)}%
                            </div>
                            <div className="text-xs text-slate-500">growth</div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="cities">
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white text-lg">Top Cities by Fan Count</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[...Array(10)].map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full bg-slate-600" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {topCities.map((city) => (
                    <div key={`${city.city}-${city.country}`} className="flex items-center justify-between p-4 bg-slate-700 rounded-lg">
                      <div className="flex items-center gap-3">
                        <MapPin className="h-5 w-5 text-purple-400" />
                        <div>
                          <h4 className="text-white font-medium">{city.city}</h4>
                          <p className="text-slate-400 text-sm">{city.country}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-white font-semibold">{formatNumber(city.fans)}</div>
                        <div className="text-slate-400 text-xs">{city.percentage.toFixed(1)}%</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="distribution">
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white text-lg">Fan Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex justify-center">
                  <Skeleton className="h-80 w-80 rounded-full bg-slate-600" />
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={400}>
                  <PieChart>
                    <Pie
                      data={topCountries}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ country_code, percentage }) => `${country_code} ${percentage.toFixed(1)}%`}
                      outerRadius={120}
                      fill="#8884d8"
                      dataKey="fans"
                    >
                      {topCountries.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1F2937', 
                        border: '1px solid #374151',
                        borderRadius: '8px',
                        color: '#F9FAFB'
                      }}
                      formatter={(value: number) => [formatNumber(value), 'Fans']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Error State */}
      {error && (
        <Card className="bg-red-500/10 border-red-500/20">
          <CardContent className="pt-6">
            <div className="text-center text-red-400">
              <p className="mb-4">{error}</p>
              <Button 
                onClick={fetchGeographicData}
                className="bg-purple-600 hover:bg-purple-700"
              >
                Try Again
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default EnhancedGeographicAnalytics;

