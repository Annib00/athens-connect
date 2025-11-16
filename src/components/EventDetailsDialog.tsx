import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Award, Users } from "lucide-react";
import { format } from "date-fns";
import { el } from "date-fns/locale";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

interface EventDetailsDialogProps {
  event: {
    id: string;
    title: string;
    description: string;
    category: string;
    date: string;
    location: string;
    image_url?: string;
    points: number;
    max_participants?: number;
    current_participants?: number;
    price?: number;
    booking_url?: string;
  } | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isRegistered?: boolean;
  onRegistrationChange?: () => void;
}

const categoryLabels: Record<string, string> = {
  volunteerism: "Εθελοντισμός",
  entertainment: "Ψυχαγωγία",
  seminars: "Σεμινάρια",
};

const categoryColors: Record<string, string> = {
  volunteerism: "bg-green-500",
  entertainment: "bg-purple-500",
  seminars: "bg-blue-500",
};

export const EventDetailsDialog = ({
  event,
  open,
  onOpenChange,
  isRegistered = false,
  onRegistrationChange,
}: EventDetailsDialogProps) => {
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  if (!event) return null;

  const handleRegister = async () => {
    if (!user) {
      toast({
        title: "Απαιτείται σύνδεση",
        description: "Πρέπει να συνδεθείτε για να δηλώσετε ενδιαφέρον",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase
        .from("event_registrations")
        .insert({
          event_id: event.id,
          user_id: user.id,
        });

      if (error) {
        if (error.code === "23505") {
          toast({
            title: "Έχετε ήδη δηλώσει ενδιαφέρον",
            description: "Είστε ήδη εγγεγραμμένος/η σε αυτήν την εκδήλωση",
            variant: "destructive",
          });
        } else {
          throw error;
        }
      } else {
        toast({
          title: "Επιτυχής δήλωση ενδιαφέροντος!",
          description: `Κερδίσατε ${event.points} πόντους!`,
        });
        onRegistrationChange?.();
        onOpenChange(false);
      }
    } catch (error: any) {
      toast({
        title: "Σφάλμα",
        description: error.message || "Δεν ήταν δυνατή η δήλωση ενδιαφέροντος",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUnregister = async () => {
    if (!user) return;

    setLoading(true);

    try {
      const { error } = await supabase
        .from("event_registrations")
        .delete()
        .eq("event_id", event.id)
        .eq("user_id", user.id);

      if (error) throw error;

      toast({
        title: "Ακύρωση επιτυχής",
        description: "Η δήλωση ενδιαφέροντος ακυρώθηκε",
      });
      onRegistrationChange?.();
      onOpenChange(false);
    } catch (error: any) {
      toast({
        title: "Σφάλμα",
        description: error.message || "Δεν ήταν δυνατή η ακύρωση",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <DialogTitle className="text-2xl mb-2">{event.title}</DialogTitle>
              <Badge className={categoryColors[event.category]}>
                {categoryLabels[event.category]}
              </Badge>
            </div>
          </div>
          <DialogDescription className="text-base mt-4">
            {event.description}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="w-4 h-4" />
            <span>
              {event.date && new Date(event.date).toString() !== 'Invalid Date'
                ? format(new Date(event.date), "PPP 'στις' HH:mm", { locale: el })
                : 'Ημερομηνία μη διαθέσιμη'}
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="w-4 h-4" />
            <span>{event.location}</span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <Award className="w-4 h-4" />
            <span className="font-semibold">{event.points} πόντοι</span>
          </div>

          {event.price !== undefined && event.price > 0 && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <span className="text-xl font-bold text-primary">{event.price.toFixed(2)}€</span>
            </div>
          )}

          <div className="flex items-center gap-2 text-muted-foreground">
            <Users className="w-4 h-4" />
            <span className="font-semibold">
              {event.current_participants || 0} άτομα έχουν δηλώσει συμμετοχή
              {event.max_participants && ` (Μέγιστο: ${event.max_participants})`}
            </span>
          </div>
        </div>

        <div className="flex gap-2 mt-6">
          {event.price !== undefined && event.price > 0 && event.booking_url ? (
            <Button
              onClick={() => window.open(event.booking_url, '_blank')}
              className="flex-1"
            >
              Αγορά Εισιτηρίου
            </Button>
          ) : (
            <>
              {isRegistered ? (
                <Button
                  onClick={handleUnregister}
                  disabled={loading}
                  variant="destructive"
                  className="flex-1"
                >
                  {loading ? "Ακύρωση..." : "Ακύρωση Δήλωσης"}
                </Button>
              ) : (
                <Button
                  onClick={handleRegister}
                  disabled={loading}
                  className="flex-1"
                >
                  {loading ? "Δήλωση..." : "Δήλωση Ενδιαφέροντος"}
                </Button>
              )}
            </>
          )}
          <Button onClick={() => onOpenChange(false)} variant="outline">
            Κλείσιμο
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
