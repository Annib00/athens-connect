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
    const OPENWEATHER_API_KEY = Deno.env.get('WEATHERAPI_KEY'); // Using WEATHERAPI_KEY env var for OpenWeather
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');

    if (!LOCATIONIQ_API_KEY || !OPENWEATHER_API_KEY || !LOVABLE_API_KEY) {
      throw new Error('Missing required API keys');
    }

    // Get location coordinates for the municipality
    // Extract city name from municipality (e.g., "Δήμος Αθηναίων" -> "Αθήνα")
    const cityName = municipality.includes('Αθηναίων') ? 'Athens' : 
                     municipality.includes('Θεσσαλονίκης') ? 'Thessaloniki' : 
                     municipality.replace('Δήμος ', '');
    
    const locationResponse = await fetch(
      `https://us1.locationiq.com/v1/search?key=${LOCATIONIQ_API_KEY}&q=${encodeURIComponent(cityName)},Greece&format=json&limit=1`
    );
    
    if (!locationResponse.ok) {
      console.error('LocationIQ API error:', locationResponse.status);
      throw new Error('Failed to fetch location data');
    }
    
    const locationData = await locationResponse.json();
    console.log('Location data:', locationData);
    
    if (!locationData || locationData.length === 0) {
      console.error('No location found for:', cityName);
      throw new Error('Municipality not found');
    }

    const { lat, lon } = locationData[0];
    console.log('Coordinates:', lat, lon);

    // Get weather data (optional - if it fails, continue without it)
    let weatherData = null;
    try {
      const weatherResponse = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${OPENWEATHER_API_KEY}&units=metric&lang=el`
      );
      
      if (weatherResponse.ok) {
        weatherData = await weatherResponse.json();
        console.log('Weather data:', weatherData);
      } else {
        const errorText = await weatherResponse.text();
        console.error('Weather API error:', weatherResponse.status, errorText);
      }
    } catch (error) {
      console.error('Weather API fetch failed:', error);
    }

    // Search for nearby places (cafes, restaurants, bars)
    let placesData = [];
    try {
      const placesResponse = await fetch(
        `https://us1.locationiq.com/v1/nearby?key=${LOCATIONIQ_API_KEY}&lat=${lat}&lon=${lon}&tag=amenity:cafe,amenity:restaurant,amenity:bar&format=json&radius=2000`
      );
      
      if (placesResponse.ok) {
        placesData = await placesResponse.json();
        console.log('Places found:', placesData?.length || 0);
      } else {
        console.error('Places API error:', placesResponse.status);
      }
    } catch (error) {
      console.error('Places API fetch failed:', error);
    }

    // Get current time info
    const now = new Date();
    const hour = now.getHours();
    const timeOfDay = hour < 12 ? 'πρωί' : hour < 17 ? 'μεσημέρι' : hour < 21 ? 'απόγευμα' : 'βράδυ';

    // Prepare context for AI
    const weatherInfo = weatherData 
      ? `Καιρός: ${weatherData.weather[0].description}, Θερμοκρασία: ${weatherData.main.temp}°C`
      : 'Πληροφορίες καιρού μη διαθέσιμες';
    
    const placesInfo = placesData.length > 0 
      ? `Διαθέσιμα μαγαζιά στην περιοχή: ${placesData.slice(0, 10).map((p: any) => p.name || p.address?.name || 'Μαγαζί').join(', ')}`
      : 'Πρότεινε γενικές κατηγορίες μαγαζιών στην περιοχή (καφετέριες, εστιατόρια, μπαρ)';

    const systemPrompt = `Είσαι ένας έξυπνος βοηθός που προτείνει μαγαζιά (καφετέριες, εστιατόρια, μπαρ) στον Δήμο ${municipality}.
    
Πληροφορίες που έχεις:
- Ώρα ημέρας: ${timeOfDay} (${hour}:00)
- ${weatherInfo}
- ${placesInfo}

Δίνε σύντομες, φιλικές προτάσεις βάσει του καιρού και της ώρας. ${placesData.length > 0 ? 'Πρότεινε συγκεκριμένα μαγαζιά από τη λίστα.' : ''}`;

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
      
      // Handle specific error codes
      if (aiResponse.status === 402) {
        return new Response(
          JSON.stringify({
            error: 'insufficient_credits',
            message: 'Δεν υπάρχουν αρκετά credits για το Lovable AI. Παρακαλώ προσθέστε credits στο workspace σας από τις ρυθμίσεις.',
            recommendation: `Συγγνώμη, δεν μπορώ να σου δώσω προτάσεις αυτή τη στιγμή λόγω έλλειψης credits. 

Ωστόσο, βάσει των στοιχείων που έχω:
- Ώρα: ${timeOfDay}
${weatherInfo}

${placesData.length > 0 ? `Κοντινά μαγαζιά: ${placesData.slice(0, 5).map((p: any) => p.name || p.address?.name).join(', ')}` : 'Δεν βρέθηκαν κοντινά μαγαζιά.'}`,
            weather: weatherData ? {
              description: weatherData.weather[0].description,
              temp: weatherData.main.temp,
              icon: weatherData.weather[0].icon,
            } : null,
          }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200, // Return 200 but with error info
          }
        );
      }
      
      if (aiResponse.status === 429) {
        return new Response(
          JSON.stringify({
            error: 'rate_limit',
            message: 'Πολλά αιτήματα. Παρακαλώ προσπαθήστε ξανά σε λίγο.',
            recommendation: 'Παρακαλώ περιμένετε λίγο πριν ξανά ρωτήσετε.',
          }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200,
          }
        );
      }
      
      throw new Error('AI API error');
    }

    const aiData = await aiResponse.json();
    const recommendation = aiData.choices[0].message.content;

    return new Response(
      JSON.stringify({
        recommendation,
        weather: weatherData ? {
          description: weatherData.weather[0].description,
          temp: weatherData.main.temp,
          icon: weatherData.weather[0].icon,
        } : null,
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
