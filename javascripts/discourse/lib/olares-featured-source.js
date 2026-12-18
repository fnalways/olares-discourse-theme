import { cleanFeatured } from "./olares-community.js";

export function featuredEndpoint(source, canManage) {
  if (source === "plugin") return "/olares-featured/feed.json";
  if (source === "plugin_preview" && canManage) return "/olares-featured/preview.json";
  return null;
}

export function pluginFeatured(data, base) {
  return cleanFeatured((Array.isArray(data?.cards) ? data.cards : []).map((card, index) => ({
    title: card.title, url: card.url,
    cover_image: typeof card.image === "string" && card.image.startsWith("//") ? `https:${card.image}` : card.image,
    image_alt: card.image_alt,
    discussion_url: card.discussion_url || "",
    position: index,
  })), base);
}
