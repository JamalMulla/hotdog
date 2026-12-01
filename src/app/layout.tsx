import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { AppSidebar } from "@/components/app-sidebar";
import { AuthGate } from "@/components/auth";
import { SettingsProvider } from "@/components/settings";
import { getCatalog } from "@/lib/catalog";
import { RoleSwitcher } from "@/components/role-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

const geistSans = Geist({ variable: "--font-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Hotdog or Not",
  description: "Enterprise-grade hotdog classification",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <AuthGate>
            <SettingsProvider catalog={await getCatalog()}>
              <TooltipProvider>
                <SidebarProvider>
                  <AppSidebar />
                  <SidebarInset>
                    <header className="sticky top-0 z-10 flex h-12 items-center justify-between border-b bg-background px-4">
                      <SidebarTrigger />
                      <div className="flex items-center gap-2">
                        <RoleSwitcher />
                        <ThemeToggle />
                      </div>
                    </header>
                    <main className="mx-auto w-full max-w-4xl p-4 md:p-8">{children}</main>
                  </SidebarInset>
                </SidebarProvider>
              </TooltipProvider>
            </SettingsProvider>
          </AuthGate>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
