import {
  LayoutDashboard, Upload, Activity, Brain, BarChart3,
  Settings, LogOut, Droplets, ChevronRight, User
} from "lucide-react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useToast } from "@/hooks/use-toast";
import { removeToken, getUser } from "@/utils/api";

const navItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Upload Data", url: "/upload", icon: Upload },
  { title: "Train Models", url: "/train", icon: Brain },
  { title: "Analysis", url: "/analysis", icon: BarChart3 },
  { title: "IoT Simulation", url: "/iot-simulation", icon: Activity },
  { title: "Settings", url: "/settings", icon: Settings },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const user = getUser();

  const handleLogout = () => {
    removeToken();
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out",
    });
    navigate("/auth");
  };

  const isExpanded = state === "expanded";

  return (
    <Sidebar collapsible="icon" className="border-r-0">
      <SidebarContent className="bg-sidebar text-sidebar-foreground flex flex-col">
        {/* Brand Header */}
        <div className={`px-4 py-5 border-b border-sidebar-border ${isExpanded ? '' : 'px-2 py-4'}`}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-teal-900/30">
              <Droplets className="w-5 h-5 text-white" />
            </div>
            {isExpanded && (
              <div className="animate-fade-in">
                <h2 className="text-sm font-bold text-sidebar-accent-foreground tracking-tight">EcoFlow</h2>
                <p className="text-[10px] text-sidebar-foreground/60 font-medium uppercase tracking-widest">Insight</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <SidebarGroup className="flex-1 pt-4">
          {isExpanded && (
            <p className="px-4 mb-2 text-[10px] font-semibold uppercase tracking-widest text-sidebar-foreground/40">
              Navigation
            </p>
          )}
          <SidebarGroupContent>
            <SidebarMenu className="space-y-0.5 px-2">
              {navItems.map((item) => {
                const isActive = location.pathname === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <NavLink
                        to={item.url}
                        className={`
                          group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium
                          transition-all duration-200 ease-out
                          ${isActive
                            ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-sm"
                            : "text-sidebar-foreground/70 hover:text-sidebar-accent-foreground hover:bg-sidebar-accent/50"
                          }
                        `}
                      >
                        {isActive && (
                          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-emerald-400" />
                        )}
                        <item.icon className={`h-[18px] w-[18px] flex-shrink-0 transition-colors ${isActive ? "text-emerald-400" : "text-sidebar-foreground/50 group-hover:text-sidebar-foreground/80"}`} />
                        {isExpanded && (
                          <span className="flex-1">{item.title}</span>
                        )}
                        {isExpanded && isActive && (
                          <ChevronRight className="h-3.5 w-3.5 text-sidebar-foreground/40" />
                        )}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* User Section + Logout */}
        <div className="border-t border-sidebar-border p-3">
          {isExpanded && user && (
            <div className="flex items-center gap-3 px-2 py-2 mb-2 rounded-lg bg-sidebar-accent/30">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center flex-shrink-0">
                <User className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-sidebar-accent-foreground truncate">
                  {user.username}
                </p>
                <p className="text-[10px] text-sidebar-foreground/50">Administrator</p>
              </div>
            </div>
          )}
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                onClick={handleLogout}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-sidebar-foreground/60 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200"
              >
                <LogOut className="h-[18px] w-[18px] flex-shrink-0" />
                {isExpanded && <span>Log out</span>}
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </div>
      </SidebarContent>
    </Sidebar>
  );
}
