import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin } from "lucide-react";
import { EventDetailsDialog } from "./EventDetailsDialog";
import { format } from "date-fns";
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
}

const categoryColors: Record<string, string> = {
  volunteerism: "bg-green-500",
  entertainment: "bg-purple-500",
  seminars: "bg-blue-500",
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
}: EventCardProps) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  
  // Format date for display in card
  const formattedDate = format(new Date(date), "PPP 'στις' HH:mm", { locale: el });

  return (
    <>
      <Card 
        className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
        onClick={() => setDialogOpen(true)}
      >
        {image && (
          <div className="h-48 overflow-hidden">
            <img src={image} alt={title} className="w-full h-full object-cover" />
          </div>
        )}
        <CardHeader>
          <div className="flex items-start justify-between gap-2 mb-2">
            <CardTitle className="text-xl">{title}</CardTitle>
            <Badge className={categoryColors[category]}>
              {categoryLabels[category]}
            </Badge>
          </div>
          <CardDescription className="line-clamp-2">{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span>{formattedDate}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              <span>{location}</span>
            </div>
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
