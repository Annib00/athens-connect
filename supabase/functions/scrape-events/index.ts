import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.81.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface Event {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  image_url?: string;
  points: number;
  tags?: string[];
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Starting event scraping process...');

    // Create Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const lovableApiKey = Deno.env.get('LOVABLE_API_KEY')!;

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Fetch the website content
    console.log('Fetching cultureisathens.gr/event-listing-1/...');
    const websiteResponse = await fetch('https://cultureisathens.gr/event-listing-1/');
    const html = await websiteResponse.text();

    // Use Lovable AI to extract structured event data
    console.log('Using Lovable AI to extract event data...');
    const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${lovableApiKey}`,
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          {
            role: 'system',
            content: `You are an event data extractor for Greek cultural events from cultureisathens.gr.
            
            Extract events that have this pattern in the HTML:
            - Event title (link text)
            - "Παίζει τώρα" status indicator
            - Date range (e.g., "23 Οκτωβρίου 2025 10:00-17 Νοεμβρίου 2025 19:00")
            - Venue/Location (e.g., "Δημοτική Πινακοθήκη", "Δημοτική Αγορά Κυψέλης")
            - Categories (e.g., "Εικαστικά", "Θέατρο", "Εργαστήριο")
            - Description text
            
            Return ONLY a valid JSON array with this structure:
            [
              {
                "title": "string (Greek event title)",
                "description": "string (max 200 chars, Greek description)",
                "category": "entertainment" | "seminars" | "volunteerism",
                "date": "ISO 8601 date string (YYYY-MM-DDTHH:mm:ss+00:00) - use start date",
                "location": "string (venue name in Greek)",
                "image_url": null,
                "points": number (entertainment: 30-40, seminars/workshops: 50-60, volunteerism: 60-70),
                "tags": ["array of relevant Greek category names"]
              }
            ]
            
            Categorization rules:
            - "entertainment": Concerts, exhibitions, performances, cinema, visual arts (Εικαστικά, Μουσική, Θέατρο, Συναυλία, Έκθεση)
            - "seminars": Educational workshops, training, lectures (Εργαστήριο, Σεμινάριο, Εκπαίδευση, Ομιλία)
            - "volunteerism": Community events, volunteer activities (Φιλανθρωπική Εκδήλωση, Εθελοντισμός)
            
            IMPORTANT: 
            - Extract ALL events found in the content
            - Use actual Greek text from the page
            - Convert Greek month names to dates (Νοεμβρίου=11, Οκτωβρίου=10, etc.)
            - Return empty array [] ONLY if truly no events found`
          },
          {
            role: 'user',
            content: `Extract ALL events from this content:\n\n${html.substring(0, 20000)}`
          }
        ],
        temperature: 0.1,
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error('AI API error:', errorText);
      throw new Error(`AI API failed: ${aiResponse.status}`);
    }

    const aiResult = await aiResponse.json();
    console.log('AI Response:', JSON.stringify(aiResult, null, 2));

    let events: Event[] = [];
    
    try {
      const content = aiResult.choices[0].message.content;
      // Remove markdown code blocks if present
      const jsonContent = content.replace(/```json\n?|\n?```/g, '').trim();
      events = JSON.parse(jsonContent);
      console.log(`Extracted ${events.length} events`);
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError);
      console.error('AI content:', aiResult.choices[0].message.content);
      throw new Error('Failed to parse event data from AI response');
    }

    // Insert events into database
    let insertedCount = 0;
    let skippedCount = 0;

    for (const event of events) {
      try {
        // Check if event already exists (by title and approximate date)
        const { data: existing } = await supabase
          .from('events')
          .select('id')
          .eq('title', event.title)
          .single();

        if (existing) {
          console.log(`Event already exists: ${event.title}`);
          skippedCount++;
          continue;
        }

        // Insert new event
        const { error: insertError } = await supabase
          .from('events')
          .insert({
            title: event.title,
            description: event.description,
            category: event.category,
            date: event.date,
            location: event.location,
            image_url: event.image_url,
            points: event.points,
            tags: event.tags || [],
          });

        if (insertError) {
          console.error(`Failed to insert event ${event.title}:`, insertError);
        } else {
          console.log(`Inserted event: ${event.title}`);
          insertedCount++;
        }
      } catch (error) {
        console.error(`Error processing event ${event.title}:`, error);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `Scraping completed successfully`,
        stats: {
          total_extracted: events.length,
          inserted: insertedCount,
          skipped: skippedCount,
        },
        events: events,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('Error in scrape-events function:', error);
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
