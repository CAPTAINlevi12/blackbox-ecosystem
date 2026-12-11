import { Box, Camera, Cpu, SearchCheck, Sliders } from "lucide-react";
import type { ModuleSlug } from "../../data/modules";

export function ModuleIcon({
  slug,
  className = "h-5 w-5",
}: {
  slug: ModuleSlug;
  className?: string;
}) {
  switch (slug) {
    case "investigate":
      return <SearchCheck className={className} />;
    case "what-if":
      return <Sliders className={className} />;
    case "explore":
      return <Camera className={className} />;
    case "lab":
      return <Cpu className={className} />;
    case "construct":
      return <Box className={className} />;
  }
}
