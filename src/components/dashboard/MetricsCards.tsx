import { Card, CardContent } from "@/components/ui/card";
import { Droplet, Activity, Beaker, TrendingUp } from "lucide-react";

const getStatusStyle = (status: string) => {
  switch (status) {
    case "warning":
      return { border: "border-l-amber-500", icon: "text-amber-500", bg: "bg-amber-500/10" };
    case "danger":
      return { border: "border-l-red-500", icon: "text-red-500", bg: "bg-red-500/10" };
    default:
      return { border: "border-l-emerald-500", icon: "text-emerald-500", bg: "bg-emerald-500/10" };
  }
};

interface MetricsCardsProps {
  dashboardData: any;
}

export function MetricsCards({ dashboardData }: MetricsCardsProps) {
  const defaultMetrics = [
    { title: "TDS Level", value: "No Data", change: "Upload data to begin", icon: Droplet, status: "normal" },
    { title: "pH Level", value: "No Data", change: "Upload data to begin", icon: Beaker, status: "normal" },
    { title: "TSS Level", value: "No Data", change: "Upload data to begin", icon: Activity, status: "normal" },
    { title: "Data Points", value: "0", change: "No datasets", icon: TrendingUp, status: "normal" },
  ];

  const iconMap: Record<string, any> = {
    "TDS Level": Droplet,
    "pH Level": Beaker,
    "TSS Level": Activity,
    "Data Points": TrendingUp,
  };

  const metrics = dashboardData?.metrics
    ? dashboardData.metrics.map((m: any) => ({
      ...m,
      icon: iconMap[m.title] || TrendingUp,
    }))
    : defaultMetrics;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 stagger-children">
      {metrics.map((metric: any) => {
        const Icon = metric.icon;
        const style = getStatusStyle(metric.status);
        return (
          <Card
            key={metric.title}
            className={`card-hover border-l-4 ${style.border} border-t-0 border-r-0 border-b-0 bg-card`}
          >
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-3">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  {metric.title}
                </p>
                <div className={`w-8 h-8 rounded-lg ${style.bg} flex items-center justify-center`}>
                  <Icon className={`h-4 w-4 ${style.icon}`} />
                </div>
              </div>
              <div className="text-2xl font-bold text-foreground tracking-tight">{metric.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{metric.change}</p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
