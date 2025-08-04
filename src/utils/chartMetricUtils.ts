/**
 * Utility functions for processing ChartMetric API responses
 */

// Extract the latest value from a time-series array
export const extractLatestValue = (timeSeriesArray: any[]): number | null => {
  if (!timeSeriesArray || timeSeriesArray.length === 0) return null;
  
  // Try to get the most recent entry first
  const latest = timeSeriesArray[timeSeriesArray.length - 1] || timeSeriesArray[0];
  return latest?.value || latest?.timestep?.value || null;
};

// Extract growth rate from time-series data
export const extractGrowthRate = (timeSeriesArray: any[]): number => {
  if (!timeSeriesArray || timeSeriesArray.length === 0) return 0;
  
  const latest = timeSeriesArray[timeSeriesArray.length - 1] || timeSeriesArray[0];
  return latest?.weekly_diff_percent || latest?.monthly_diff_percent || latest?.diff_percent || 0;
};

// Process artist profile data from ChartMetric API
export const processArtistData = (rawData: any) => {
  if (!rawData) return null;
  
  return {
    name: rawData.name,
    image_url: rawData.image_url,
    genres: extractGenres(rawData.genres),
    hometown_city: rawData.hometown_city,
    current_city: rawData.current_city,
    verified: rawData.verified,
    cm_artist: rawData.cm_artist || rawData.id
  };
};

// Extract genres from nested genre structure
export const extractGenres = (genresData: any): string[] => {
  if (!genresData) return [];
  
  const genres: string[] = [];
  
  // Handle different genre data structures
  if (genresData.primary?.name) {
    genres.push(genresData.primary.name);
  }
  
  if (genresData.secondary && Array.isArray(genresData.secondary)) {
    genres.push(...genresData.secondary.map((g: any) => g.name).filter(Boolean));
  }
  
  // Fallback for simple array format
  if (Array.isArray(genresData)) {
    genres.push(...genresData.filter(Boolean));
  }
  
  return genres.filter(Boolean);
};

// Process platform stats to extract follower/listener counts
export const processPlatformStats = (platformData: any, platform: string) => {
  if (!platformData) return null;
  
  let followers = null;
  let monthlyListeners = null;
  let growthRate = 0;
  
  switch (platform) {
    case 'spotify':
      followers = extractLatestValue(platformData.followers);
      monthlyListeners = extractLatestValue(platformData.listeners);
      growthRate = extractGrowthRate(platformData.followers) || extractGrowthRate(platformData.listeners);
      break;
      
    case 'youtube':
      followers = extractLatestValue(platformData.subscribers);
      growthRate = extractGrowthRate(platformData.subscribers);
      break;
      
    case 'instagram':
    case 'tiktok':
      followers = extractLatestValue(platformData.followers);
      growthRate = extractGrowthRate(platformData.followers);
      break;
      
    default:
      // Try to find any follower-like data
      followers = extractLatestValue(platformData.followers) ||
                 extractLatestValue(platformData.subscribers) ||
                 extractLatestValue(platformData.fans);
      growthRate = extractGrowthRate(platformData.followers) ||
                  extractGrowthRate(platformData.subscribers) ||
                  extractGrowthRate(platformData.fans);
  }
  
  return {
    followers,
    monthlyListeners,
    growthRate
  };
};

// Format numbers for display
export const formatNumber = (num: number): string => {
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

// Extract track/chart data for chart positions
export const processChartData = (tracksData: any): any[] => {
  if (!tracksData) return [];
  
  // Handle different response structures
  let tracks = [];
  
  if (Array.isArray(tracksData)) {
    tracks = tracksData;
  } else if (tracksData.tracks && Array.isArray(tracksData.tracks)) {
    tracks = tracksData.tracks;
  } else if (tracksData.data && Array.isArray(tracksData.data)) {
    tracks = tracksData.data;
  }
  
  // Convert track data to chart position format
  return tracks.slice(0, 10).map((track: any, index: number) => ({
    chart_name: track.chart_name || track.name || `Track ${index + 1}`,
    country: track.country || track.market,
    position: track.position || track.current_position || track.peak_position || (index + 1),
    movement: track.movement || track.position_change,
    track_name: track.name || track.track_name || track.title,
    platform: track.platform || track.source || 'Unknown',
    peak_position: track.peak_position,
    weeks_on_chart: track.weeks_on_chart || track.duration
  }));
};