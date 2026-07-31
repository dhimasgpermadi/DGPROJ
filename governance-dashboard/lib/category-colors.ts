// Each requester category gets a fixed color, used as a left-edge "tab" —
// a nod to physical filing/registry tabs, applied consistently across the
// table, KPI breakdowns, and charts so a category is always recognizable
// at a glance without reading the label.
export const CATEGORY_COLORS: Record<string, string> = {
  KAPU: "#1F6F78", // teal
  KANWIL: "#6B5B95", // muted violet
  KACAB: "#96692A", // ochre
  Eksternal: "#B4433A", // brick
  DEWAS: "#4C7A5B", // moss
};

export function categoryColor(category: string | null | undefined): string {
  if (!category) return "#9AA0A6";
  return CATEGORY_COLORS[category] ?? "#9AA0A6";
}
