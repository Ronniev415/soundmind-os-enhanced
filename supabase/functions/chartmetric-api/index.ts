
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { endpoint } = await req.json();
    
    if (!endpoint) {
      throw new Error('Endpoint parameter is required');
    }

    // Get valid access token
    const authResponse = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/chartmetric-auth`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${Deno.env.get('SUPABASE_ANON_KEY')}`,
      },
      body: JSON.stringify({}),
    });

    if (!authResponse.ok) {
      throw new Error('Failed to get access token');
    }

    const { token } = await authResponse.json();
    
    // Make request to ChartMetric API
    const startTime = Date.now();
    const apiResponse = await fetch(`https://api.chartmetric.com${endpoint}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    const responseTime = Date.now() - startTime;

    // Log the API request
    const rateLimitRemaining = apiResponse.headers.get('X-RateLimit-Remaining');
    const rateLimitReset = apiResponse.headers.get('X-RateLimit-Reset');
    
    await supabaseClient.from('api_request_log').insert({
      endpoint,
      response_time_ms: responseTime,
      status_code: apiResponse.status,
      rate_limit_remaining: rateLimitRemaining ? parseInt(rateLimitRemaining) : null,
      rate_limit_reset: rateLimitReset ? parseInt(rateLimitReset) : null,
    });

    if (!apiResponse.ok) {
      console.error(`ChartMetric API error: ${apiResponse.status} for ${endpoint}`);
      
      if (apiResponse.status === 401) {
        // Token expired, clear stored tokens and retry
        await supabaseClient
          .from('chartmetric_tokens')
          .delete()
          .lt('expires_at', new Date(Date.now() + 5 * 60 * 1000).toISOString()); // Clear tokens expiring in next 5 minutes
        
        return new Response(JSON.stringify({ error: 'Token expired, please retry' }), {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      
      if (apiResponse.status === 429) {
        return new Response(JSON.stringify({ 
          error: 'Rate limit exceeded',
          resetTime: rateLimitReset 
        }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    const data = await apiResponse.json();
    
    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in chartmetric-api function:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
