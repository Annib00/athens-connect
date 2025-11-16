import { useEffect, useState } from "react";
import Navigation from "@/components/Navigation";
import EventCard from "@/components/EventCard";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const Volunteerism = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState<any[]>([]);
  const [registrations, setRegistrations] = useState<Set<string>>(new Set());
  const [eventParticipants, setEventParticipants] = useState<Record<string, number>>({});

  useEffect(() => {
    fetchEvents();
  }, [user]);

  const fetchEvents = async () => {
    const { data: eventsData } = await supabase
      .from("events")
      .select("*")
      .eq("category", "volunteerism")
      .order("date", { ascending: true });

    if (eventsData) {
      setEvents(eventsData);
      
      // Fetch registration counts for all events
      const eventIds = eventsData.map(e => e.id);
      const { data: registrationCounts } = await supabase
        .from("event_registrations")
        .select("event_id")
        .in("event_id", eventIds);

      if (registrationCounts) {
        const counts: Record<string, number> = {};
        registrationCounts.forEach((reg) => {
          counts[reg.event_id] = (counts[reg.event_id] || 0) + 1;
        });
        setEventParticipants(counts);
      }
    }

    if (user) {
      const { data: registrationsData } = await supabase
        .from("event_registrations")
        .select("event_id")
        .eq("user_id", user.id);

      if (registrationsData) {
        setRegistrations(new Set(registrationsData.map(r => r.event_id)));
      }
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Εθελοντισμός</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => (
            <EventCard
              key={event.id}
              id={event.id}
              title={event.title}
              description={event.description}
              category={event.category}
              date={event.date}
              location={event.location}
              image={event.image_url}
              points={event.points}
              max_participants={event.max_participants}
              current_participants={eventParticipants[event.id] || 0}
              isRegistered={registrations.has(event.id)}
              onRegistrationChange={fetchEvents}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Volunteerism;
