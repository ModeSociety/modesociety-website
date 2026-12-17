import type { Metadata } from "next";

/**
 * The admin panel installs as its own app ("Mode Admin"): Add to Home Screen on iPhone, Install in
 * Chrome on a computer. The manifest is scoped to /admin, so the public site never offers it. There's
 * deliberately no service worker: admin data is never cached on the device, and sign-in works as before.
 */
export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
  manifest: "/admin.webmanifest",
  appleWebApp: { capable: true, title: "Mode Admin", statusBarStyle: "default" },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-paper">{children}</div>;
}
