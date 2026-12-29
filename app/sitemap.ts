import type { MetadataRoute } from "next";
import { SITE_URL, sitePaths } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return sitePaths.map((path) => ({ url: new URL(path, SITE_URL).href }));
}
