
import useChartMetricAPI from "@/hooks/useChartMetric";
import { processArtistData } from "@/utils/chartMetricUtils";

interface ArtistProfileHeaderProps {
  artistId: string;
}

interface Artist {
  name: string;
  image_url?: string;
  genres?: string[];
  hometown_city?: string;
  current_city?: string;
  verified?: boolean;
  cm_artist?: number;
}

const ArtistProfileHeader = ({ artistId }: ArtistProfileHeaderProps) => {
  const { data: artist, isLoading, error } = useChartMetricAPI(`/api/artist/${artistId}`, true, 60 * 60 * 1000); // 1 hour cache

  if (isLoading) {
    return (
      <div className="flex items-center space-x-4 p-6 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl animate-pulse">
        <div className="w-24 h-24 bg-white/20 rounded-full"></div>
        <div className="space-y-2">
          <div className="h-8 w-48 bg-white/20 rounded"></div>
          <div className="h-4 w-32 bg-white/20 rounded"></div>
          <div className="h-4 w-40 bg-white/20 rounded"></div>
        </div>
      </div>
    );
  }

  if (error || !artist) {
    return (
      <div className="p-6 bg-gradient-to-r from-red-600 to-pink-600 rounded-xl text-white">
        <h2 className="text-xl font-bold mb-2">Error Loading Artist</h2>
        <p className="text-red-200">{error?.message || 'Artist not found'}</p>
      </div>
    );
  }

  const artistData = processArtistData(artist) || artist as Artist;

  return (
    <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-purple-600 via-pink-600 to-purple-700 p-6 text-white shadow-2xl">
      <div className="absolute inset-0 bg-black/20"></div>
      <div className="relative flex items-center space-x-6">
        <div className="relative">
          {artistData.image_url ? (
            <img 
              src={artistData.image_url} 
              alt={artistData.name} 
              className="w-24 h-24 rounded-full border-4 border-white/30 shadow-xl" 
            />
          ) : (
            <div className="w-24 h-24 rounded-full border-4 border-white/30 shadow-xl bg-purple-500 flex items-center justify-center">
              <span className="text-2xl font-bold">{artistData.name?.[0]}</span>
            </div>
          )}
          {artistData.verified && (
            <div className="absolute -bottom-1 -right-1 bg-blue-500 rounded-full p-1">
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
          )}
        </div>
        <div className="flex-1">
          <h1 className="text-3xl font-bold mb-2">{artistData.name}</h1>
          {artistData.genres && artistData.genres.length > 0 && (
            <p className="text-purple-200 mb-1">{artistData.genres.join(" • ")}</p>
          )}
          {(artistData.hometown_city || artistData.current_city) && (
            <p className="text-sm text-purple-200">
              {artistData.hometown_city && artistData.current_city 
                ? `${artistData.hometown_city} → ${artistData.current_city}`
                : artistData.hometown_city || artistData.current_city}
            </p>
          )}
          {artistData.cm_artist && (
            <p className="text-xs text-purple-300 mt-1">ChartMetric ID: {artistData.cm_artist}</p>
          )}
        </div>
        <div className="hidden md:flex flex-col items-end space-y-2">
          <div className="bg-white/20 backdrop-blur-sm rounded-lg px-3 py-1">
            <span className="text-sm font-medium">ChartMetric Artist</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArtistProfileHeader;
