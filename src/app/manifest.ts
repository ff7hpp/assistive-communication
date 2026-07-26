import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "وصال - التواصل المساعد",
    short_name: "وصال",
    description: "تطبيق تواصل مساعد يربط المستخدم بمقدمي الرعاية.",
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
