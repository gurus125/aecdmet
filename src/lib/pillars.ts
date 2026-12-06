import { Award, HandHeart, TrendingUp, Users } from "lucide-react";

/** The association's four pillars (from the website strategy blueprint). Shared by server and client code. */
export const PILLARS = [
  { key: "connect", label: "Connect", I: Users },
  { key: "support", label: "Support", I: HandHeart },
  { key: "advance", label: "Advance", I: TrendingUp },
  { key: "celebrate", label: "Celebrate", I: Award },
] as const;
