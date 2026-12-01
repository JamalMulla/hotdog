"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { History, LayoutDashboard, ScanSearch, Settings, ShieldCheck, Users } from "lucide-react";
import { useSession } from "@/components/auth";
import { Logo } from "@/components/logo";
import { UserMenu } from "@/components/user-menu";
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
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";

const NAV = [
  { href: "/", label: "Classify", icon: ScanSearch },
  { href: "/history", label: "History", icon: History },
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/members", label: "Members", icon: Users, adminOnly: true },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { settings, findModel } = useSettings();
  const { setOpenMobile } = useSidebar();
  const { role } = useSession();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="/" onClick={() => setOpenMobile(false)}>
                <Logo className="size-8! shrink-0" />
                <div className="leading-tight">
                  <div className="text-sm font-semibold">Hotdog or Not</div>
                  <div className="text-xs text-muted-foreground">Enterprise</div>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV.filter((item) => !item.adminOnly || role === "admin").map(({ href, label, icon: Icon }) => (
                <SidebarMenuItem key={href}>
                  <SidebarMenuButton asChild isActive={pathname === href} tooltip={label}>
                    <Link href={href} onClick={() => setOpenMobile(false)}>
                      <Icon />
                      <span>{label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <div className="space-y-1 px-2 py-1.5 text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
          <div>{findModel(settings.model)?.name}</div>
          {settings.zdr && (
            <div className="flex items-center gap-1">
              <ShieldCheck className="size-3.5" /> Zero data retention
            </div>
          )}
        </div>
        <SidebarMenu>
          <SidebarMenuItem>
            <UserMenu />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
