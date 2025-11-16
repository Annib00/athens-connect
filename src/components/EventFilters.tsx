import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { CalendarClock, TrendingUp, DollarSign, SortAsc, SortDesc } from "lucide-react";
import { Button } from "@/components/ui/button";

export type SortOption = "date-asc" | "date-desc" | "popularity" | "free" | "live";
export type SortDirection = "asc" | "desc";

interface EventFiltersProps {
  sortOption: SortOption;
  onSortChange: (value: SortOption) => void;
  totalEvents: number;
  liveEventsCount?: number;
}

export const EventFilters = ({
  sortOption,
  onSortChange,
  totalEvents,
  liveEventsCount = 0,
}: EventFiltersProps) => {
  return (
    <div className="mb-8 space-y-4">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary" className="text-sm">
            {totalEvents} Εκδηλώσεις
          </Badge>
          {liveEventsCount > 0 && (
            <Badge variant="default" className="text-sm bg-red-500 hover:bg-red-600 animate-pulse">
              {liveEventsCount} Live τώρα
            </Badge>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <Select value={sortOption} onValueChange={onSortChange}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Ταξινόμηση" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="date-asc">
                <div className="flex items-center gap-2">
                  <CalendarClock className="w-4 h-4" />
                  <span>Πιο κοντινές πρώτα</span>
                </div>
              </SelectItem>
              <SelectItem value="date-desc">
                <div className="flex items-center gap-2">
                  <CalendarClock className="w-4 h-4" />
                  <span>Πιο μακρινές πρώτα</span>
                </div>
              </SelectItem>
              <SelectItem value="popularity">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  <span>Περισσότερη ζήτηση</span>
                </div>
              </SelectItem>
              <SelectItem value="free">
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4" />
                  <span>Δωρεάν εκδηλώσεις</span>
                </div>
              </SelectItem>
              <SelectItem value="live">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  <span>Live τώρα</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
};
