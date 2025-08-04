-- Create comprehensive database schema for ChartMetric data caching

-- Artists table
CREATE TABLE IF NOT EXISTS public.artists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chartmetric_id VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  image_url TEXT,
  spotify_artist_ids TEXT[],
  youtube_artist_ids TEXT[],
  instagram_handle VARCHAR(100),
  tiktok_handle VARCHAR(100),
  genres TEXT[],
  hometown_city VARCHAR(100),
  current_city VARCHAR(100),
  verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Platform statistics cache
CREATE TABLE IF NOT EXISTS public.artist_platform_stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  artist_id UUID REFERENCES public.artists(id) ON DELETE CASCADE,
  platform VARCHAR(50) NOT NULL,
  followers BIGINT,
  monthly_listeners BIGINT,
  subscribers BIGINT,
  video_views BIGINT,
  popularity INTEGER,
  engagement_rate DECIMAL(5,2),
  growth_rate DECIMAL(5,2),
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(artist_id, platform)
);

-- Tracks table
CREATE TABLE IF NOT EXISTS public.tracks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chartmetric_id VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  artist_id UUID REFERENCES public.artists(id) ON DELETE CASCADE,
  image_url TEXT,
  duration_ms INTEGER,
  release_date DATE,
  spotify_track_id VARCHAR(50),
  youtube_track_id VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Chart positions tracking
CREATE TABLE IF NOT EXISTS public.chart_positions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  artist_id UUID REFERENCES public.artists(id) ON DELETE CASCADE,
  track_id UUID REFERENCES public.tracks(id) ON DELETE CASCADE,
  chart_name VARCHAR(100) NOT NULL,
  position INTEGER NOT NULL,
  movement INTEGER DEFAULT 0,
  country VARCHAR(10),
  platform VARCHAR(50),
  date DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Playlist placements
CREATE TABLE IF NOT EXISTS public.playlist_placements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  artist_id UUID REFERENCES public.artists(id) ON DELETE CASCADE,
  track_id UUID REFERENCES public.tracks(id) ON DELETE CASCADE,
  playlist_id VARCHAR(100) NOT NULL,
  playlist_name VARCHAR(255) NOT NULL,
  followers BIGINT,
  platform VARCHAR(50) DEFAULT 'spotify',
  curator VARCHAR(255),
  position INTEGER,
  added_date DATE,
  removed_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Fan metrics by city
CREATE TABLE IF NOT EXISTS public.fan_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  artist_id UUID REFERENCES public.artists(id) ON DELETE CASCADE,
  city_id VARCHAR(50) NOT NULL,
  city_name VARCHAR(100) NOT NULL,
  country_code VARCHAR(10) NOT NULL,
  fan_count BIGINT NOT NULL,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(artist_id, city_id)
);

-- Track platform statistics
CREATE TABLE IF NOT EXISTS public.track_platform_stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  track_id UUID REFERENCES public.tracks(id) ON DELETE CASCADE,
  platform VARCHAR(50) NOT NULL,
  streams BIGINT,
  views BIGINT,
  likes BIGINT,
  comments BIGINT,
  shares BIGINT,
  playlist_reach BIGINT,
  skip_rate DECIMAL(5,2),
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(track_id, platform)
);

-- Global charts data
CREATE TABLE IF NOT EXISTS public.global_charts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform VARCHAR(50) NOT NULL,
  country VARCHAR(10) NOT NULL,
  chart_name VARCHAR(100) NOT NULL,
  position INTEGER NOT NULL,
  track_id UUID REFERENCES public.tracks(id) ON DELETE CASCADE,
  movement INTEGER DEFAULT 0,
  date DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.artists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.artist_platform_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tracks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chart_positions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.playlist_placements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fan_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.track_platform_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.global_charts ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access (music data is generally public)
CREATE POLICY "Allow public read access to artists" ON public.artists FOR SELECT USING (true);
CREATE POLICY "Allow public read access to artist_platform_stats" ON public.artist_platform_stats FOR SELECT USING (true);
CREATE POLICY "Allow public read access to tracks" ON public.tracks FOR SELECT USING (true);
CREATE POLICY "Allow public read access to chart_positions" ON public.chart_positions FOR SELECT USING (true);
CREATE POLICY "Allow public read access to playlist_placements" ON public.playlist_placements FOR SELECT USING (true);
CREATE POLICY "Allow public read access to fan_metrics" ON public.fan_metrics FOR SELECT USING (true);
CREATE POLICY "Allow public read access to track_platform_stats" ON public.track_platform_stats FOR SELECT USING (true);
CREATE POLICY "Allow public read access to global_charts" ON public.global_charts FOR SELECT USING (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_artists_chartmetric_id ON public.artists(chartmetric_id);
CREATE INDEX IF NOT EXISTS idx_artist_platform_stats_artist_platform ON public.artist_platform_stats(artist_id, platform);
CREATE INDEX IF NOT EXISTS idx_tracks_chartmetric_id ON public.tracks(chartmetric_id);
CREATE INDEX IF NOT EXISTS idx_chart_positions_artist_date ON public.chart_positions(artist_id, date);
CREATE INDEX IF NOT EXISTS idx_playlist_placements_artist ON public.playlist_placements(artist_id);
CREATE INDEX IF NOT EXISTS idx_fan_metrics_artist ON public.fan_metrics(artist_id);
CREATE INDEX IF NOT EXISTS idx_global_charts_platform_country_date ON public.global_charts(platform, country, date);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_artists_updated_at
  BEFORE UPDATE ON public.artists
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_artist_platform_stats_updated_at
  BEFORE UPDATE ON public.artist_platform_stats
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();