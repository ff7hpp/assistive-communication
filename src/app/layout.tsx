import "@fontsource-variable/noto-sans-arabic";
import "material-symbols/outlined.css";
import type { Metadata, Viewport } from "next";
import { AuthProvider } from "@/features/auth/auth-provider";
import { OneSignalProvider } from "@/features/notifications/onesignal-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "وصال",
    template: "%s | وصال",
  },
  description: "تطبيق تواصل بسيط وواضح بين أفراد العائلة.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f8f9ff",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <AuthProvider>
          <OneSignalProvider>{children}</OneSignalProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
