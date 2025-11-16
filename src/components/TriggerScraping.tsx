import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { RefreshCw, Loader2 } from "lucide-react";

export const TriggerScraping = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleScrape = async () => {
    setIsLoading(true);

    try {
      console.log('Triggering scrape-events function...');
      
      const { data, error } = await supabase.functions.invoke('scrape-events', {
        body: {},
      });

      if (error) {
        console.error('Function error:', error);
        throw error;
      }

      console.log('Scrape result:', data);

      if (data.success) {
        toast({
          title: "Νέα Events!",
          description: `Προστέθηκαν ${data.stats.inserted} νέα events από το cultureisathens.gr`,
        });
        
        // Reload page to show new events
        setTimeout(() => window.location.reload(), 1500);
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
    <Button
      onClick={handleScrape}
      disabled={isLoading}
      variant="outline"
      size="sm"
      className="gap-2"
    >
      {isLoading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          Φόρτωση...
        </>
      ) : (
        <>
          <RefreshCw className="w-4 h-4" />
          Ενημέρωση από cultureisathens.gr
        </>
      )}
    </Button>
  );
};
