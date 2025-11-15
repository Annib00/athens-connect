import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { municipality, userMessage } = await req.json();
    
    const LOCATIONIQ_API_KEY = Deno.env.get('LOCATIONIQ_API_KEY');
    const OPENWEATHER_API_KEY = Deno.env.get('OPENWEATHER_API_KEY');
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');

    if (!LOCATIONIQ_API_KEY || !OPENWEATHER_API_KEY || !LOVABLE_API_KEY) {
      throw new Error('Missing required API keys');
    }

    // Get location coordinates for the municipality
    const locationResponse = await fetch(
      `https://us1.locationiq.com/v1/search?key=${LOCATIONIQ_API_KEY}&q=${encodeURIComponent(municipality)},Greece&format=json&limit=1`
    );
    const locationData = await locationResponse.json();
    
    if (!locationData || locationData.length === 0) {
      throw new Error('Municipality not found');
    }

    const { lat, lon } = locationData[0];

    // Get weather data
    const weatherResponse = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${OPENWEATHER_API_KEY}&units=metric&lang=el`
    );
    const weatherData = await weatherResponse.json();

    // Search for nearby places (cafes, restaurants, bars)
    const placesResponse = await fetch(
      `https://us1.locationiq.com/v1/nearby?key=${LOCATIONIQ_API_KEY}&lat=${lat}&lon=${lon}&tag=amenity:cafe,amenity:restaurant,amenity:bar&format=json&radius=2000`
    );
    const placesData = await placesResponse.json();

    // Get current time info
    const now = new Date();
    const hour = now.getHours();
    const timeOfDay = hour < 12 ? 'πρωί' : hour < 17 ? 'μεσημέρι' : hour < 21 ? 'απόγευμα' : 'βράδυ';

    // Prepare context for AI
    const systemPrompt = `Είσαι ένας έξυπνος βοηθός που προτείνει μαγαζιά (καφετέριες, εστιατόρια, μπαρ) στον Δήμο ${municipality}.
    
Πληροφορίες που έχεις:
- Ώρα ημέρας: ${timeOfDay} (${hour}:00)
- Καιρός: ${weatherData.weather[0].description}, Θερμοκρασία: ${weatherData.main.temp}°C
- Διαθέσιμα μαγαζιά στην περιοχή: ${placesData.slice(0, 10).map((p: any) => p.name || p.address?.name || 'Μαγαζί').join(', ')}

Δίνε σύντομες, φιλικές προτάσεις βάσει του καιρού και της ώρας. Πρότεινε συγκεκριμένα μαγαζιά από τη λίστα.`;

    // Call Lovable AI for personalized recommendation
    const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage || 'Πρότεινέ μου ένα μαγαζί για τώρα' }
        ],
        stream: false,
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error('AI API error:', aiResponse.status, errorText);
      throw new Error('AI API error');
    }

    const aiData = await aiResponse.json();
    const recommendation = aiData.choices[0].message.content;

    return new Response(
      JSON.stringify({
        recommendation,
        weather: {
          description: weatherData.weather[0].description,
          temp: weatherData.main.temp,
          icon: weatherData.weather[0].icon,
        },
        timeOfDay,
        nearbyPlaces: placesData.slice(0, 5).map((p: any) => ({
          name: p.name || p.address?.name || 'Μαγαζί',
          address: p.display_name,
        })),
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
