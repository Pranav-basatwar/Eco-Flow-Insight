import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/dashboard/AppSidebar";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { ForecastVisualization } from "@/components/analysis/ForecastVisualization";
import { RealTimeAnomalies } from "@/components/analysis/RealTimeAnomalies";
import { ModelMetrics } from "@/components/analysis/ModelMetrics";
import { isAuthenticated } from "@/utils/api";

const Analysis = () => {
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate("/auth");
    }
  }, [navigate]);

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <DashboardHeader />
          <main className="flex-1 p-6 space-y-6 overflow-auto">
            <div>
              <h2 className="text-3xl font-bold mb-2">Analysis & Results</h2>
              <p className="text-muted-foreground">
                View forecasts, anomalies, and model performance metrics
              </p>
            </div>
            <ModelMetrics />
            <ForecastVisualization />
            <RealTimeAnomalies />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Analysis;
