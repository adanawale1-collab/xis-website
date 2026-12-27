import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Xisbiga Isbeddel-doonka Soomaaliyeed (XIS)",
    short_name: "XIS",
    description:
      "Website-ka iyo app-ka rasmiga ah ee Xisbiga Isbeddel-doonka Soomaaliyeed (XIS).",
    start_url: "/",
    display: "standalone",
    background_color: "#f7fafc",
    theme_color: "#05395d",
    orientation: "portrait-primary",
    lang: "so",
    categories: ["news", "social"],
    icons: [
      {
        src: "/icons/xis-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/xis-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/xis-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
