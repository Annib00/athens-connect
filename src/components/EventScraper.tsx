import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { RefreshCw, CheckCircle, AlertCircle, Loader2 } from "lucide-react";

interface ScrapeStats {
  total_extracted: number;
  inserted: number;
  skipped: number;
}

interface EventScraperProps {
  onScrapeComplete?: () => void;
}

export const EventScraper = ({ onScrapeComplete }: EventScraperProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [stats, setStats] = useState<ScrapeStats | null>(null);
  const { toast } = useToast();

  const handleScrape = async () => {
    setIsLoading(true);
    setStats(null);

    try {
      console.log('Calling scrape-events function...');
      
      const { data, error } = await supabase.functions.invoke('scrape-events', {
        body: {},
      });

      if (error) {
        console.error('Function error:', error);
        throw error;
      }

      console.log('Scrape result:', data);

      if (data.success) {
        setStats(data.stats);
        toast({
          title: "Επιτυχής ενημέρωση!",
          description: `Προστέθηκαν ${data.stats.inserted} νέα events από το cultureisathens.gr`,
        });
        
        // Call the callback to refresh events list
        if (onScrapeComplete) {
          onScrapeComplete();
        }
      } else {
        throw new Error(data.error || 'Failed to scrape events');
      }
    } catch (error: any) {
      console.error('Error scraping events:', error);
      toast({
        title: "Σφάλμα",
        description: error.message || "Δεν ήταν δυνατή η ανάκτηση των events",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="border-2 border-primary/20">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <RefreshCw className="w-5 h-5" />
              Ενημέρωση Events
            </CardTitle>
            <CardDescription>
              Αυτόματη ανάκτηση εκδηλώσεων από το cultureisathens.gr
            </CardDescription>
          </div>
          <Button
            onClick={handleScrape}
            disabled={isLoading}
            size="lg"
            className="gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Ανάκτηση...
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4" />
                Ενημέρωση
              </>
            )}
          </Button>
        </div>
      </CardHeader>

      {stats && (
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-primary/5 rounded-lg">
              <span className="text-sm font-medium">Σύνολο Events</span>
              <Badge variant="secondary">{stats.total_extracted}</Badge>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-500/10 rounded-lg">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-sm font-medium">Προστέθηκαν</span>
              </div>
              <Badge className="bg-green-600">{stats.inserted}</Badge>
            </div>
            <div className="flex items-center justify-between p-3 bg-orange-500/10 rounded-lg">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-orange-600" />
                <span className="text-sm font-medium">Παραλείφθηκαν (υπάρχουν ήδη)</span>
              </div>
              <Badge className="bg-orange-600">{stats.skipped}</Badge>
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  );
};
