import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { HouseCategory } from "@/types/house";
export function CategoryBadge({ category }: { category: HouseCategory | null }) {
  if (!category) return <span className="text-muted-foreground">Belum tersedia</span>;
  return <Badge variant="outline" className={cn("capitalize", category === "sedang" && "border-primary/40 bg-accent text-gold-ink", category === "berat" && "border-destructive/30 bg-destructive/10 text-destructive")}>{category}</Badge>;
}
