import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Users, Award } from "lucide-react";
import { EventDetailsDialog } from "./EventDetailsDialog";
import { format, isWithinInterval, addHours } from "date-fns";
import { el } from "date-fns/locale";

interface EventCardProps {
  id: string;
  title: string;
  description: string;
  category: string;
  date: string; // Raw ISO date from database
  location: string;
  image?: string;
  points: number;
  max_participants?: number;
  current_participants?: number;
  isRegistered?: boolean;
  onRegistrationChange?: () => void;
  price?: number;
  booking_url?: string;
}

const categoryColors: Record<string, string> = {
  volunteerism: "bg-success text-success-foreground",
  entertainment: "bg-vibrant-purple text-white",
  seminars: "bg-vibrant-teal text-white",
};

const categoryLabels: Record<string, string> = {
  volunteerism: "Εθελοντισμός",
  entertainment: "Ψυχαγωγία",
  seminars: "Σεμινάρια",
};

const EventCard = ({ 
  id,
  title, 
  description, 
  category, 
  date, 
  location, 
  image,
  points,
  max_participants,
  current_participants = 0,
  isRegistered = false,
  onRegistrationChange,
  price = 0,
  booking_url,
}: EventCardProps) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  
  const eventDate = new Date(date);
  const now = new Date();
  
  // Check if event is live (happening now - within event time + 3 hours)
  const isLive = isWithinInterval(now, {
    start: eventDate,
    end: addHours(eventDate, 3)
  });
  
  // Format date for display in card
  const formattedDate = format(eventDate, "PPP 'στις' HH:mm", { locale: el });

  return (
    <>
      <Card 
        className="overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer group relative border-2 hover:border-primary/20"
        onClick={() => setDialogOpen(true)}
      >
        {isLive && (
          <div className="absolute top-2 left-2 z-10">
            <Badge className="bg-accent hover:bg-accent/90 animate-pulse">
              <div className="w-2 h-2 rounded-full bg-white mr-1" />
              Live
            </Badge>
          </div>
        )}
        {image ? (
          <div className="h-48 overflow-hidden relative">
            <img 
              src={image} 
              alt={title} 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          </div>
        ) : (
          <div className="h-48 bg-gradient-primary flex items-center justify-center">
            <span className="text-4xl text-white">{categoryLabels[category][0]}</span>
          </div>
        )}
        <CardHeader>
          <div className="flex items-start justify-between gap-2 mb-2">
            <CardTitle className="text-xl group-hover:text-primary transition-colors">
              {title}
            </CardTitle>
            <Badge className={categoryColors[category]}>
              {categoryLabels[category]}
            </Badge>
          </div>
          <CardDescription className="line-clamp-2">{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="w-4 h-4" />
              <span>{formattedDate}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="w-4 h-4" />
              <span className="line-clamp-1">{location}</span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-border">
              <div className="flex items-center gap-2 text-primary font-semibold">
                <Award className="w-4 h-4" />
                <span>{points} πόντοι</span>
              </div>
              <div className="flex items-center gap-2 text-foreground font-semibold">
                <Users className="w-4 h-4" />
                <span>{current_participants}</span>
                {max_participants && (
                  <span className="text-muted-foreground">/ {max_participants}</span>
                )}
              </div>
            </div>
            {price > 0 && (
              <div className="flex items-center justify-between pt-2">
                <span className="text-lg font-bold text-primary">{price.toFixed(2)}€</span>
                {booking_url && (
                  <Badge variant="secondary">Απαιτείται Εισιτήριο</Badge>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <EventDetailsDialog
        event={{
          id,
          title,
          description,
          category,
          date, // Pass raw date to dialog
          location,
          image_url: image,
          points,
          max_participants,
          current_participants,
          price,
          booking_url,
        }}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        isRegistered={isRegistered}
        onRegistrationChange={onRegistrationChange}
      />
    </>
  );
};

export default EventCard;
