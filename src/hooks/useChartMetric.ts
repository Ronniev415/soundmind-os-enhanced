
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface ChartMetricError {
  error: string;
  resetTime?: string;
}

const useChartMetricAPI = (endpoint: string, enabled = true, staleTime = 5 * 60 * 1000) => {
  return useQuery({
    queryKey: ['chartmetric', endpoint],
    queryFn: async () => {
      console.log(`Fetching ChartMetric data: ${endpoint}`);
      
      const { data, error } = await supabase.functions.invoke('chartmetric-api', {
        body: { endpoint },
      });

      if (error) {
        console.error('Supabase function error:', error);
        throw new Error(error.message || 'Failed to fetch data');
      }

      if (data?.error) {
        const chartMetricError = data as ChartMetricError;
        console.error('ChartMetric API error:', chartMetricError.error);
        throw new Error(chartMetricError.error);
      }

      return data;
    },
    enabled,
    staleTime, // Data considered fresh for this duration
    retry: (failureCount, error) => {
      // Don't retry on authentication errors
      if (error.message.includes('Token expired') || error.message.includes('Rate limit exceeded')) {
        return false;
      }
      return failureCount < 3;
    },
  });
};

export default useChartMetricAPI;
