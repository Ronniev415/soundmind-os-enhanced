import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

interface GeographicAnalyticsProps {
  artistId: string;
}

interface CityData {
  city: string;
  country: string;
  fan_count: number;
  percentage: number;
  rank: number;
}

interface CountryData {
  country: string;
  country_code: string;
  fan_count: number;
  percentage: number;
  rank: number;
  streams?: number;
}

const GeographicAnalytics = ({ artistId }: GeographicAnalyticsProps) => {
  const [cities, setCities] = useState<CityData[]>([]);
  const [countries, setCountries] = useState<CountryData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewType, setViewType] = useState("countries");

  const fetchGeographicData = async () => {
    if (!artistId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const [fanMetricsRes, citiesRes, countriesRes] = await Promise.all([
        supabase.functions.invoke('chartmetric-api', {
          body: { endpoint: `/artist/${artistId}/fan-metrics` }
        }),
        supabase.functions.invoke('chartmetric-api', {
          body: { endpoint: `/artist/${artistId}/cities` }
        }),
        supabase.functions.invoke('chartmetric-api', {
          body: { endpoint: `/artist/${artistId}/countries` }
        })
      ]);

      // Process cities data
      if (citiesRes.data?.cities) {
        const processedCities = citiesRes.data.cities.slice(0, 20).map((city: any, index: number) => ({
          city: city.city || city.name,
          country: city.country,
          fan_count: city.fan_count || city.listeners || 0,
          percentage: city.percentage || 0,
          rank: index + 1
        }));
        setCities(processedCities);
      }

      // Process countries data
      if (countriesRes.data?.countries) {
        const processedCountries = countriesRes.data.countries.slice(0, 20).map((country: any, index: number) => ({
          country: country.country || country.name,
          country_code: country.country_code || country.code,
          fan_count: country.fan_count || country.listeners || 0,
          percentage: country.percentage || 0,
          rank: index + 1,
          streams: country.streams
        }));
        setCountries(processedCountries);
      }
    } catch (error) {
      console.error('Failed to fetch geographic data:', error);
      setError('Failed to load geographic data. Please try again.');
      setCities([]);
      setCountries([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGeographicData();
  }, [artistId]);

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    }
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
  };

  const getTopMarket = () => {
    return countries.length > 0 ? countries[0] : null;
  };

  const getTotalFans = () => {
    return countries.reduce((sum, country) => sum + country.fan_count, 0);
  };

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-blue-600 border-blue-500">
          <CardContent className="p-4 text-white">
            <h3 className="text-sm font-medium opacity-90">Top Market</h3>
            <p className="text-3xl font-bold">{getTopMarket()?.country || 'N/A'}</p>
            {getTopMarket() && (
              <p className="text-sm opacity-75">{getTopMarket()?.percentage.toFixed(1)}% of fans</p>
            )}
          </CardContent>
        </Card>
        
        <Card className="bg-green-600 border-green-500">
          <CardContent className="p-4 text-white">
            <h3 className="text-sm font-medium opacity-90">Total Markets</h3>
            <p className="text-3xl font-bold">{countries.length}</p>
          </CardContent>
        </Card>
        
        <Card className="bg-purple-600 border-purple-500">
          <CardContent className="p-4 text-white">
            <h3 className="text-sm font-medium opacity-90">Global Reach</h3>
            <p className="text-3xl font-bold">{formatNumber(getTotalFans())}</p>
          </CardContent>
        </Card>
      </div>

      {/* Geographic Data */}
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white">Geographic Distribution</CardTitle>
          <CardDescription className="text-slate-400">
            Fan distribution across different markets
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between items-center mb-6">
            <Select value={viewType} onValueChange={setViewType}>
              <SelectTrigger className="w-48 bg-slate-700 border-slate-600 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-700 border-slate-600">
                <SelectItem value="countries" className="text-white focus:bg-slate-600">Countries</SelectItem>
                <SelectItem value="cities" className="text-white focus:bg-slate-600">Cities</SelectItem>
              </SelectContent>
            </Select>

            <Button 
              onClick={fetchGeographicData}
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
                onClick={fetchGeographicData}
                className="mt-2 bg-purple-600 hover:bg-purple-700"
              >
                Try Again
              </Button>
            </div>
          )}

          {loading ? (
            <div className="space-y-4">
              {[...Array(10)].map((_, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-slate-700 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <Skeleton className="h-8 w-8 rounded bg-slate-600" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-32 bg-slate-600" />
                      <Skeleton className="h-3 w-24 bg-slate-600" />
                    </div>
                  </div>
                  <Skeleton className="h-6 w-16 bg-slate-600" />
                </div>
              ))}
            </div>
          ) : viewType === "countries" && countries.length > 0 ? (
            <div className="space-y-3">
              {countries.map((country) => (
                <div 
                  key={country.country_code} 
                  className="flex items-center justify-between p-4 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    <div className="text-xl font-bold text-purple-400 w-8">
                      #{country.rank}
                    </div>
                    
                    <div className="flex-1">
                      <h4 className="font-medium text-white">{country.country}</h4>
                      <p className="text-sm text-slate-300">
                        {formatNumber(country.fan_count)} fans ({country.percentage.toFixed(1)}%)
                      </p>
                      {country.streams && (
                        <p className="text-xs text-slate-400">
                          {formatNumber(country.streams)} streams
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <Badge variant="outline" className="text-purple-400 border-purple-400">
                    {country.country_code}
                  </Badge>
                </div>
              ))}
            </div>
          ) : viewType === "cities" && cities.length > 0 ? (
            <div className="space-y-3">
              {cities.map((city, index) => (
                <div 
                  key={`${city.city}-${index}`} 
                  className="flex items-center justify-between p-4 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    <div className="text-xl font-bold text-purple-400 w-8">
                      #{city.rank}
                    </div>
                    
                    <div className="flex-1">
                      <h4 className="font-medium text-white">{city.city}</h4>
                      <p className="text-sm text-slate-300">{city.country}</p>
                      <p className="text-xs text-slate-400">
                        {formatNumber(city.fan_count)} fans ({city.percentage.toFixed(1)}%)
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : !error ? (
            <div className="text-center py-8 text-slate-400">
              <p>No geographic data available for this artist.</p>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
};

export default GeographicAnalytics;