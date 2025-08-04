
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

    // Check for valid existing token
    const { data: existingTokens } = await supabaseClient
      .from('chartmetric_tokens')
      .select('*')
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false })
      .limit(1);

    if (existingTokens && existingTokens.length > 0) {
      console.log('Using existing valid token');
      return new Response(JSON.stringify({ 
        token: existingTokens[0].access_token,
        expires_at: existingTokens[0].expires_at 
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Get new token from ChartMetric
    console.log('Requesting new token from ChartMetric');
    const refreshToken = Deno.env.get('CHARTMETRIC_REFRESH_TOKEN');
    
    if (!refreshToken) {
      throw new Error('ChartMetric refresh token not configured');
    }

    const response = await fetch('https://api.chartmetric.com/api/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        refreshtoken: refreshToken
      }),
    });

    if (!response.ok) {
      console.error('ChartMetric token request failed:', response.status, await response.text());
      throw new Error(`Failed to get ChartMetric token: ${response.status}`);
    }

    const tokenData = await response.json();
    console.log('Received new token from ChartMetric');

    // Calculate expiration time (expires_in is in seconds)
    const expiresAt = new Date(Date.now() + (tokenData.expires_in * 1000));

    // Store new token in database
    const { error: insertError } = await supabaseClient
      .from('chartmetric_tokens')
      .insert({
        access_token: tokenData.token,
        expires_at: expiresAt.toISOString(),
      });

    if (insertError) {
      console.error('Failed to store token:', insertError);
      throw new Error('Failed to store access token');
    }

    // Clean up old tokens
    await supabaseClient
      .from('chartmetric_tokens')
      .delete()
      .lt('expires_at', new Date().toISOString());

    return new Response(JSON.stringify({ 
      token: tokenData.token,
      expires_at: expiresAt.toISOString()
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in chartmetric-auth function:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
