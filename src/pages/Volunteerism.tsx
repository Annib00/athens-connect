import { useEffect, useState } from "react";
import Navigation from "@/components/Navigation";
import EventCard from "@/components/EventCard";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { format } from "date-fns";
import { el } from "date-fns/locale";

const Volunteerism = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState<any[]>([]);
  const [registrations, setRegistrations] = useState<Set<string>>(new Set());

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
              date={format(new Date(event.date), "PPP 'στις' HH:mm", { locale: el })}
              location={event.location}
              image={event.image_url}
              points={event.points}
              max_participants={event.max_participants}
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
