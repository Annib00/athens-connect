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
        model: 'google/gemini-2.5-pro',
        messages: [
          {
            role: 'system',
            content: `You are an expert event data extractor for Greek cultural events.
            
            CRITICAL: You MUST extract ALL events from the page. There should be around 12+ events.
            
            Each event on the page follows this pattern:
            - Image thumbnail (look for img tags with src attribute)
            - Event title (clickable link)
            - Status: "Παίζει τώρα" (currently active)
            - Date range: "DD Μήνα YYYY HH:MM - DD Μήνα YYYY HH:MM"
            - Venue: Greek location name (e.g., "Δημοτική Πινακοθήκη", "Δημοτική Αγορά Κυψέλης")
            - Categories: Tags like "Εικαστικά", "Θέατρο", "Εργαστήριο", "Μουσική", etc.
            - Description: Greek text describing the event
            
            Return a JSON array with ALL events found:
            [
              {
                "title": "exact Greek title from page",
                "description": "Greek description (max 200 chars)",
                "category": "entertainment" | "seminars" | "volunteerism",
                "date": "start date in ISO format YYYY-MM-DDTHH:mm:ss+00:00",
                "end_date": "end date in ISO format YYYY-MM-DDTHH:mm:ss+00:00",
                "location": "exact Greek venue name",
                "image_url": "extract image URL from img src. If relative path, prepend https://cultureisathens.gr. If no image found, use null",
                "points": 30-70,
                "tags": ["exact Greek category names from page"]
              }
            ]
            
            IMAGE EXTRACTION RULES:
            - Look for <img> tags within each event block
            - Extract the src attribute value
            - If src starts with /, prepend "https://cultureisathens.gr"
            - If src starts with http, use as-is
            - If no image found, set to null
            
            CATEGORIZATION RULES (be precise):
            - "entertainment": Εικαστικά (visual arts), Θέατρο (theatre), Μουσική (music), Συναυλία, Έκθεση (exhibition), Performance, Προβολές, Σινεμά, Χορός, Φεστιβάλ
            - "seminars": Εργαστήριο (workshop), Σεμινάριο, Εκπαίδευση, Ομιλίες (talks), Σχολεία (schools/classes)
            - "volunteerism": Φιλανθρωπική Εκδήλωση, Εθελοντισμός
            
            POINTS ASSIGNMENT:
            - Entertainment/Cultural: 30-40 points
            - Educational workshops: 50-60 points
            - Volunteer activities: 60-70 points
            
            DATE CONVERSION (Greek months to numbers):
            Ιανουαρίου=01, Φεβρουαρίου=02, Μαρτίου=03, Απριλίου=04, Μαΐου=05, Ιουνίου=06,
            Ιουλίου=07, Αυγούστου=08, Σεπτεμβρίου=09, Οκτωβρίου=10, Νοεμβρίου=11, Δεκεμβρίου=12
            
            YEAR HANDLING:
            - Current year is 2025
            - For dates that show "2025" in the HTML, use 2025
            - For dates that show "2026" in the HTML, use 2026
            - If year is not specified or unclear, use 2025 for months Nov-Dec, and 2026 for months Jan-Oct
            
            IMPORTANT: Extract ALL events - aim for 12+ events. Do NOT skip any!`
          },
          {
            role: 'user',
            content: `Extract ALL events from this content. There should be around 12 events. Extract every single one:\n\n${html.substring(0, 25000)}`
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
