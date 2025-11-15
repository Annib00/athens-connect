import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin } from "lucide-react";

interface EventCardProps {
  title: string;
  description: string;
  category: string;
  date?: string;
  location?: string;
  image?: string;
}

const EventCard = ({ title, description, category, date, location, image }: EventCardProps) => {
  const getCategoryColor = (cat: string) => {
    const colors: Record<string, string> = {
      volunteerism: "bg-success/10 text-success",
      entertainment: "bg-accent/10 text-accent",
      seminars: "bg-primary/10 text-primary",
      culture: "bg-warning/10 text-warning",
    };
    return colors[cat.toLowerCase()] || "bg-muted text-muted-foreground";
  };

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      {image && (
        <div className="h-48 overflow-hidden">
          <img src={image} alt={title} className="w-full h-full object-cover" />
        </div>
      )}
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <Badge className={getCategoryColor(category)}>{category}</Badge>
        </div>
        <CardTitle className="text-xl">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 mb-4">
          {date && (
            <div className="flex items-center text-sm text-muted-foreground">
              <Calendar className="w-4 h-4 mr-2" />
              {date}
            </div>
          )}
          {location && (
            <div className="flex items-center text-sm text-muted-foreground">
              <MapPin className="w-4 h-4 mr-2" />
              {location}
            </div>
          )}
        </div>
        <Button className="w-full">Περισσότερα</Button>
      </CardContent>
    </Card>
  );
};

export default EventCard;
