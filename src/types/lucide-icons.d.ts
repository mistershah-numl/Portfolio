// The per-icon barrel of lucide-react (used only by the admin icon picker).
declare module "lucide-react/dist/esm/icons/index.js" {
  import type { ComponentType } from "react";
  const icons: Record<string, ComponentType<{ className?: string; size?: number }>>;
  export = icons;
}
