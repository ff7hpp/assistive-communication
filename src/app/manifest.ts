import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "وصال - تواصل عائلي بسيط",
    short_name: "وصال",
    description: "تطبيق تواصل بسيط وواضح بين أفراد العائلة.",
    start_url: "/",
    display: "standalone",
    background_color: "#f8f9ff",
    theme_color: "#0058be",
    lang: "ar",
    dir: "rtl",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
