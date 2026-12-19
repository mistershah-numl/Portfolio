// Full Lucide icon set for the admin icon picker. Imported from the per-icon barrel
// (not "lucide-react") so the whole library stays in an admin-only chunk and the
// public site only downloads the handful of icons it actually uses.
import * as all from "lucide-react/dist/esm/icons/index.js";
export const icons = all as unknown as Record<string, React.ComponentType<{ className?: string; size?: number }>>;
