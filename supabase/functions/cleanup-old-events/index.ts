import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.81.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Starting cleanup of old events...');

    // Create Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Calculate cutoff date (24 hours ago)
    const cutoffDate = new Date();
    cutoffDate.setHours(cutoffDate.getHours() - 24);
    const cutoffDateISO = cutoffDate.toISOString();

    console.log(`Deleting events that ended before: ${cutoffDateISO}`);

    // Delete events where the date has passed by more than 24 hours
    const { data: deletedEvents, error } = await supabase
      .from('events')
      .delete()
      .lt('date', cutoffDateISO)
      .select('id, title, date');

    if (error) {
      console.error('Error deleting old events:', error);
      throw error;
    }

    const deletedCount = deletedEvents?.length || 0;
    console.log(`Deleted ${deletedCount} old events`);

    if (deletedCount > 0) {
      console.log('Deleted events:', deletedEvents.map(e => e.title).join(', '));
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `Cleanup completed successfully`,
        deleted_count: deletedCount,
        deleted_events: deletedEvents,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('Error in cleanup-old-events function:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});
