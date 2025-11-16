import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MessageCircle, Send, Loader2, Cloud, MapPin } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface ShopRecommendationChatProps {
  municipality: string;
}

const ShopRecommendationChat = ({ municipality }: ShopRecommendationChatProps) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [weatherInfo, setWeatherInfo] = useState<any>(null);
  const { toast } = useToast();

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userMessage }]);
    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('shop-recommendations', {
        body: { municipality, userMessage },
      });

      if (error) throw error;

      // Handle error responses from the edge function
      if (data.error) {
        setMessages(prev => [
          ...prev,
          { role: "assistant", content: data.recommendation || data.message },
        ]);
        
        // Show toast for specific errors
        if (data.error === 'insufficient_credits') {
          toast({
            title: "Προσοχή",
            description: "Τα credits του Lovable AI έχουν εξαντληθεί. Οι προτάσεις είναι περιορισμένες.",
            variant: "default",
          });
        }
      } else {
        setMessages(prev => [
          ...prev,
          { role: "assistant", content: data.recommendation },
        ]);
      }

      if (data.weather) {
        setWeatherInfo(data.weather);
      }
    } catch (error: any) {
      console.error('Error:', error);
      toast({
        title: "Σφάλμα",
        description: "Δεν ήταν δυνατή η λήψη προτάσεων. Προσπαθήστε ξανά.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5" />
          Βοηθός Προτάσεων
        </CardTitle>
        {weatherInfo && (
          <div className="flex items-center gap-4 text-sm text-muted-foreground mt-2">
            <div className="flex items-center gap-1">
              <Cloud className="h-4 w-4" />
              {weatherInfo.description}
            </div>
            <div>{weatherInfo.temp}°C</div>
            <div className="flex items-center gap-1">
              <MapPin className="h-4 w-4" />
              {municipality}
            </div>
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {messages.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <MessageCircle className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>Ρώτησέ με για προτάσεις μαγαζιών βάσει του καιρού και της ώρας!</p>
            <p className="text-sm mt-2">π.χ. "Θέλω καφέ", "Πού να πάω για φαγητό;"</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-lg ${
                  msg.role === "user"
                    ? "bg-primary text-primary-foreground ml-auto max-w-[80%]"
                    : "bg-muted max-w-[90%]"
                }`}
              >
                <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
              </div>
            ))}
            {isLoading && (
              <div className="bg-muted p-3 rounded-lg max-w-[90%]">
                <Loader2 className="h-4 w-4 animate-spin" />
              </div>
            )}
          </div>
        )}

        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Γράψε το μήνυμά σου..."
            disabled={isLoading}
          />
          <Button onClick={sendMessage} disabled={isLoading || !input.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ShopRecommendationChat;
