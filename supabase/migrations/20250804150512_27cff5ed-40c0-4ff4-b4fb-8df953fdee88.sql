
-- Create table for storing ChartMetric access tokens
CREATE TABLE public.chartmetric_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  access_token TEXT NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create table for API request logging (rate limit management)
CREATE TABLE public.api_request_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  endpoint VARCHAR(255) NOT NULL,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  response_time_ms INTEGER,
  status_code INTEGER,
  rate_limit_remaining INTEGER,
  rate_limit_reset BIGINT
);

-- Enable RLS on both tables (admin only access)
ALTER TABLE public.chartmetric_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.api_request_log ENABLE ROW LEVEL SECURITY;

-- Create policies to allow service role access only
CREATE POLICY "Service role only access" ON public.chartmetric_tokens
  FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role only access" ON public.api_request_log
  FOR ALL USING (auth.role() = 'service_role');

-- Add updated_at trigger for chartmetric_tokens
CREATE TRIGGER update_chartmetric_tokens_updated_at
  BEFORE UPDATE ON public.chartmetric_tokens
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create index for faster token lookups
CREATE INDEX idx_chartmetric_tokens_expires_at ON public.chartmetric_tokens(expires_at);
CREATE INDEX idx_api_request_log_timestamp ON public.api_request_log(timestamp);
CREATE INDEX idx_api_request_log_endpoint ON public.api_request_log(endpoint);
