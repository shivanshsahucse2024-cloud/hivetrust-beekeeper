
import { Link, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  History,
  Hexagon,
  LayoutDashboard,
  Mic,
  QrCode,
  Settings,
} from "lucide-react";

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

import { LogoMark } from "./logo";
import { useSettings } from "@/lib/settings";
import { getHives } from "@/services/hives";
import { http } from "@/services/http";

const items = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "My Hives", url: "/hives", icon: Hexagon },
  { title: "Voice Assistant", url: "/voice", icon: Mic },
  { title: "Inspection History", url: "/inspections", icon: History },
  { title: "Honey Traceability", url: "/traceability", icon: QrCode },
  { title: "Settings", url: "/settings", icon: Settings },
] as const;

interface ApiaryResponse {
  status: string;
  count: number;
  apiaries: unknown[];
}

export function AppSidebar() {
  const { state, setOpenMobile } = useSidebar();
  const collapsed = state === "collapsed";

  const path = useRouterState({
    select: (r) => r.location.pathname,
  });

  const { settings } = useSettings();

  // Fetch registered hives
  const { data: hives } = useQuery({
    queryKey: ["hives"],
    queryFn: getHives,
  });

  // Fetch registered apiaries
  const { data: apiaries } = useQuery({
    queryKey: ["apiaries"],
    queryFn: async () => {
      const response = await http<ApiaryResponse>("/api/apiaries");
      return response.apiaries;
    },
  });

  const hiveCount = hives?.length;
  const apiaryCount = apiaries?.length;

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="flex items-center gap-2 px-1 py-2">
          <LogoMark className="size-8 shrink-0" />

          {!collapsed && (
            <div className="min-w-0">
              <p className="font-display text-lg font-semibold leading-tight">
                HiveTrust
              </p>
              <p className="text-[11px] text-sidebar-foreground/70">
                Voice-first beekeeping
              </p>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton
                    asChild
                    isActive={path === item.url}
                    tooltip={item.title}
                    className="data-[active=true]:bg-sidebar-primary data-[active=true]:text-sidebar-primary-foreground"
                  >
                    <Link
                      to={item.url}
                      onClick={() => setOpenMobile(false)}
                    >
                      <item.icon className="size-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        {!collapsed && (
          <div className="rounded-xl bg-sidebar-accent p-3 text-xs">
            <p className="font-medium">{settings.name}</p>

            <p className="text-sidebar-foreground/70">
              {hiveCount === undefined
                ? "Loading hives..."
                : `${hiveCount} ${hiveCount === 1 ? "hive" : "hives"}`}
              {" · "}
              {apiaryCount === undefined
                ? "Loading apiaries..."
                : `${apiaryCount} ${
                    apiaryCount === 1 ? "apiary" : "apiaries"
                  }`}
            </p>
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
