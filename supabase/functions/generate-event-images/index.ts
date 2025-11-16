import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.81.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Starting image generation for events without images...');

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const lovableApiKey = Deno.env.get('LOVABLE_API_KEY')!;

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get all events without images
    const { data: events, error: fetchError } = await supabase
      .from('events')
      .select('id, title, description, category')
      .is('image_url', null)
      .limit(10); // Process 10 at a time to avoid rate limits

    if (fetchError) {
      console.error('Error fetching events:', fetchError);
      throw fetchError;
    }

    if (!events || events.length === 0) {
      console.log('No events without images found');
      return new Response(
        JSON.stringify({ message: 'No events need images', processed: 0 }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Found ${events.length} events without images`);

    let successCount = 0;
    let errorCount = 0;

    // Process each event
    for (const event of events) {
      try {
        console.log(`Generating image for: ${event.title}`);

        // Create a detailed prompt based on the event
        const categoryContextMap: Record<string, string> = {
          entertainment: 'vibrant cultural event in Athens, artistic and colorful',
          seminars: 'professional educational setting in Athens, modern and clean',
          volunteerism: 'community gathering in Athens, warm and welcoming'
        };
        const categoryContext = categoryContextMap[event.category] || 'event in Athens';

        const prompt = `Create a beautiful, professional image for a Greek cultural event: "${event.title}". ${categoryContext}. Style: modern, high quality, 16:9 aspect ratio, suitable for event listing. Include Greek architectural or cultural elements subtly in the background. Ultra high resolution.`;

        // Generate image using Lovable AI
        const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${lovableApiKey}`,
          },
          body: JSON.stringify({
            model: 'google/gemini-2.5-flash-image-preview',
            messages: [
              {
                role: 'user',
                content: prompt
              }
            ],
            modalities: ['image', 'text']
          })
        });

        if (!aiResponse.ok) {
          const errorText = await aiResponse.text();
          console.error(`AI API error for ${event.title}:`, aiResponse.status, errorText);
          errorCount++;
          continue;
        }

        const aiData = await aiResponse.json();
        const imageUrl = aiData.choices?.[0]?.message?.images?.[0]?.image_url?.url;

        if (!imageUrl) {
          console.error(`No image generated for ${event.title}`);
          errorCount++;
          continue;
        }

        // Update the event with the generated image
        const { error: updateError } = await supabase
          .from('events')
          .update({ image_url: imageUrl })
          .eq('id', event.id);

        if (updateError) {
          console.error(`Error updating event ${event.title}:`, updateError);
          errorCount++;
        } else {
          console.log(`✓ Successfully generated and saved image for: ${event.title}`);
          successCount++;
        }

        // Add a small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000));

      } catch (error) {
        console.error(`Error processing event ${event.title}:`, error);
        errorCount++;
      }
    }

    console.log(`Image generation complete. Success: ${successCount}, Errors: ${errorCount}`);

    return new Response(
      JSON.stringify({ 
        message: 'Image generation complete',
        processed: events.length,
        success: successCount,
        errors: errorCount
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in generate-event-images:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
