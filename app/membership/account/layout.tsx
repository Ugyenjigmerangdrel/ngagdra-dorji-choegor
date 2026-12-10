import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

// My Membership behaves like an app on a phone. Its pages may draw under the phone's rounded corners
// and home indicator ("cover"); the tab bar and page padding keep content clear of them.
export const viewport: Viewport = { viewportFit: "cover", themeColor: "#0d5b2d" };

// Added to the home screen from here, it opens full screen like an app.
export const metadata: Metadata = {
  appleWebApp: { capable: true, title: "Ngagdra", statusBarStyle: "default" },
};

export default function MemberAccountLayout({ children }: { children: ReactNode }) {
  return children;
}
