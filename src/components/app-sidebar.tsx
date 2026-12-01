"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { History, ScanSearch, Settings, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { useSettings } from "@/components/settings";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

const NAV = [
  { href: "/", label: "Classify", icon: ScanSearch },
  { href: "/history", label: "History", icon: History },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { settings, findModel } = useSettings();
  const { setOpenMobile } = useSidebar();

  return (
    <Sidebar>
      <SidebarHeader>
        <Link href="/" className="flex items-center gap-2.5 px-2 py-1.5">
          <Logo className="size-7" />
          <div className="leading-tight">
            <div className="text-sm font-semibold">Hot Dog or Not</div>
            <div className="text-xs text-muted-foreground">Enterprise</div>
          </div>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV.map(({ href, label, icon: Icon }) => (
                <SidebarMenuItem key={href}>
                  <SidebarMenuButton asChild isActive={pathname === href}>
                    <Link href={href} onClick={() => setOpenMobile(false)}>
                      <Icon />
                      {label}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="flex-row items-end justify-between">
        <div className="space-y-1 px-2 py-1.5 text-xs text-muted-foreground">
          <div>{findModel(settings.model)?.name}</div>
          {settings.zdr && (
            <div className="flex items-center gap-1">
              <ShieldCheck className="size-3.5" /> Zero data retention
            </div>
          )}
        </div>
        <ThemeToggle />
      </SidebarFooter>
    </Sidebar>
  );
}
