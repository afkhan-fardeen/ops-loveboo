import type { LucideIcon } from "lucide-react";
import { Circle, Globe, Image, Mail, Megaphone, MessageSquare, Star, Store, Type, Video } from "lucide-react";

export const TYPE_ICON: Record<string, LucideIcon> = {
  banner: Image, social_post: Megaphone, reel_video: Video, email: Mail, sms: MessageSquare, ad_creative: Megaphone,
  landing_page: Globe, influencer: Star, in_store: Store, copy: Type, other: Circle,
};
export const typeIcon = (t: string): LucideIcon => TYPE_ICON[t] ?? Circle;
