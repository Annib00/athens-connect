import { useEffect, useState } from "react";
import Navigation from "@/components/Navigation";
import EventCard from "@/components/EventCard";
import { EventFilters, SortOption } from "@/components/EventFilters";
import { TriggerScraping } from "@/components/TriggerScraping";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { isWithinInterval, addHours } from "date-fns";

const Volunteerism = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState<any[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<any[]>([]);
  const [registrations, setRegistrations] = useState<Set<string>>(new Set());
  const [eventParticipants, setEventParticipants] = useState<Record<string, number>>({});
  const [sortOption, setSortOption] = useState<SortOption>("date-asc");

  useEffect(() => {
    fetchEvents();
  }, [user]);

  useEffect(() => {
    applySorting();
  }, [events, sortOption, eventParticipants]);

  const applySorting = () => {
    let sorted = [...events];
    const now = new Date();

    switch (sortOption) {
      case "date-asc":
        sorted.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        break;
      case "date-desc":
        sorted.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        break;
      case "popularity":
        sorted.sort((a, b) => 
          (eventParticipants[b.id] || 0) - (eventParticipants[a.id] || 0)
        );
        break;
      case "free":
        sorted = sorted.filter(event => event.points === 0);
        break;
      case "live":
        sorted = sorted.filter(event => {
          const eventDate = new Date(event.date);
          return isWithinInterval(now, {
            start: eventDate,
            end: addHours(eventDate, 3)
          });
        });
        break;
    }

    setFilteredEvents(sorted);
  };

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

  const liveEventsCount = events.filter(event => {
    const eventDate = new Date(event.date);
    const now = new Date();
    return isWithinInterval(now, {
      start: eventDate,
      end: addHours(eventDate, 3)
    });
  }).length;

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-green-400 bg-clip-text text-transparent">
            Εθελοντισμός
          </h1>
          <TriggerScraping />
        </div>
        <p className="text-muted-foreground mb-8">
          Συμμετέχετε σε δράσεις εθελοντισμού και κερδίστε πόντους
        </p>
        
        <EventFilters
          sortOption={sortOption}
          onSortChange={setSortOption}
          totalEvents={filteredEvents.length}
          liveEventsCount={liveEventsCount}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((event) => (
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
