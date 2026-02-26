import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Droplets, Activity, TrendingUp, Shield, ArrowRight, Waves } from "lucide-react";

const features = [
  {
    icon: Activity,
    title: "Real-time Monitoring",
    desc: "Live IoT sensor integration for continuous TDS, pH, and TSS tracking across your treatment plant.",
    color: "from-emerald-500 to-teal-600",
  },
  {
    icon: TrendingUp,
    title: "AI Forecasting",
    desc: "ARIMA and Holt-Winters models predict parameter trends 7 periods ahead with confidence intervals.",
    color: "from-cyan-500 to-blue-600",
  },
  {
    icon: Shield,
    title: "Anomaly Detection",
    desc: "Isolation Forest detects outliers in real-time, flagging deviations before they become violations.",
    color: "from-violet-500 to-purple-600",
  },
  {
    icon: Waves,
    title: "Compliance Tracking",
    desc: "Automated monitoring against CPCB/EPA discharge standards with configurable alert thresholds.",
    color: "from-amber-500 to-orange-600",
  },
];

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Subtle background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-bl from-primary/5 to-transparent rounded-full -translate-y-1/2 translate-x-1/4" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gradient-to-tr from-accent/5 to-transparent rounded-full translate-y-1/3 -translate-x-1/4" />
      </div>

      <div className="relative container mx-auto px-4 py-8">
        {/* Top nav bar */}
        <nav className="flex items-center justify-between mb-20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-lg shadow-teal-800/20">
              <Droplets className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-foreground tracking-tight">EcoFlow</span>
              <span className="text-muted-foreground ml-1 font-light">Insight</span>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={() => navigate("/auth")}
            className="rounded-lg"
          >
            Sign In
          </Button>
        </nav>

        {/* Hero */}
        <div className="max-w-3xl mx-auto text-center mb-20 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/8 border border-primary/15 text-xs font-medium text-primary mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse-subtle" />
            AI-Powered Water Quality Platform
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground mb-5 leading-[1.1]">
            Industrial Wastewater{" "}
            <span className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 bg-clip-text text-transparent">
              Intelligence
            </span>
          </h1>

          <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-8 leading-relaxed">
            Monitor TDS, pH, and TSS in real-time. Train ML models on your plant data.
            Detect anomalies before they become compliance violations.
          </p>

          <div className="flex items-center justify-center gap-3">
            <Button
              size="lg"
              onClick={() => navigate("/auth")}
              className="rounded-xl px-7 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 shadow-lg shadow-teal-700/25 text-white transition-all duration-200"
            >
              Get Started
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate("/auth")}
              className="rounded-xl px-7"
            >
              View Demo
            </Button>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 stagger-children">
          {features.map((f) => (
            <div
              key={f.title}
              className="group relative bg-card rounded-xl border border-border/60 p-5 card-hover"
            >
              <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${f.color} flex items-center justify-center mb-4 shadow-sm group-hover:shadow-md transition-shadow`}>
                <f.icon className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-semibold text-sm text-foreground mb-1.5">{f.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>

        {/* Bottom subtle text */}
        <div className="text-center mt-16 text-xs text-muted-foreground/60">
          Designed for chemical & wastewater treatment industries
        </div>
      </div>
    </div>
  );
};

export default Index;
