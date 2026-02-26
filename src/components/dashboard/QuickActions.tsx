import { useNavigate } from "react-router-dom";
import { Upload, Brain, BarChart3, Activity, ArrowUpRight } from "lucide-react";

interface QuickActionsProps {
  dashboardData: any;
}

const actions = [
  {
    title: "Upload Data",
    desc: "Import CSV or Excel datasets",
    icon: Upload,
    url: "/upload",
    color: "from-emerald-500 to-teal-600",
    always: true,
  },
  {
    title: "Train Models",
    desc: "Run ML pipeline on your data",
    icon: Brain,
    url: "/train",
    color: "from-cyan-500 to-blue-600",
    always: true,
  },
  {
    title: "View Analysis",
    desc: "Forecasts and anomaly reports",
    icon: BarChart3,
    url: "/analysis",
    color: "from-violet-500 to-purple-600",
    always: false,
  },
  {
    title: "IoT Simulation",
    desc: "Simulate real-time sensors",
    icon: Activity,
    url: "/iot-simulation",
    color: "from-amber-500 to-orange-600",
    always: true,
  },
];

export function QuickActions({ dashboardData }: QuickActionsProps) {
  const navigate = useNavigate();
  const hasResults = dashboardData?.has_training_results;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Quick Actions</h2>
          <p className="text-xs text-muted-foreground">Frequently used workflows</p>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 stagger-children">
        {actions.map((action) => {
          const isDisabled = !action.always && !hasResults;
          return (
            <button
              key={action.title}
              onClick={() => !isDisabled && navigate(action.url)}
              disabled={isDisabled}
              className={`
                group relative text-left p-4 rounded-xl border transition-all duration-200
                ${isDisabled
                  ? "border-border/40 opacity-50 cursor-not-allowed"
                  : "border-border/60 hover:border-border hover:shadow-md hover:-translate-y-0.5 cursor-pointer bg-card"
                }
              `}
            >
              <div className="flex items-start justify-between mb-3">
                <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${action.color} flex items-center justify-center shadow-sm`}>
                  <action.icon className="w-4 h-4 text-white" />
                </div>
                {!isDisabled && (
                  <ArrowUpRight className="w-4 h-4 text-muted-foreground/40 group-hover:text-muted-foreground transition-colors" />
                )}
              </div>
              <h3 className="text-sm font-semibold text-foreground mb-0.5">{action.title}</h3>
              <p className="text-xs text-muted-foreground">{action.desc}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
