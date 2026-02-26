import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/dashboard/AppSidebar";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { MetricsCards } from "@/components/dashboard/MetricsCards";
import { DataVisualization } from "@/components/dashboard/DataVisualization";
import { DataPreview } from "@/components/dashboard/DataPreview";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, TrendingUp } from "lucide-react";
import { isAuthenticated } from "@/utils/api";
import { analysisApi } from "@/utils/api";

const Dashboard = () => {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState<any>(null);

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate("/auth");
      return;
    }

    const loadDashboard = async () => {
      try {
        const data = await analysisApi.getDashboard();
        setDashboardData(data);
      } catch (error) {
        // No training results yet — that's fine
        setDashboardData(null);
      }
    };

    loadDashboard();
  }, [navigate]);

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <DashboardHeader />
          <main className="flex-1 p-6 space-y-6 overflow-auto">
            {dashboardData?.has_training_results && dashboardData.anomalies_count > 0 && (
              <Card className="border-destructive/50 bg-destructive/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-destructive">
                    <AlertTriangle className="h-5 w-5" />
                    Anomaly Alert
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-lg font-semibold">
                        {dashboardData.anomalies_count} anomalies detected in latest analysis
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Immediate attention required for out-of-range values
                      </p>
                    </div>
                    <Badge variant="destructive" className="text-lg px-4 py-2">
                      High Priority
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            )}

            <MetricsCards dashboardData={dashboardData} />
            <QuickActions dashboardData={dashboardData} />
            <DataPreview />
            <DataVisualization />

            {dashboardData?.has_training_results && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    Quick Insights
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="p-4 border rounded-lg">
                      <p className="text-sm text-muted-foreground">ARIMA Accuracy</p>
                      <p className="text-2xl font-bold text-primary">
                        {dashboardData.arima_accuracy != null
                          ? `${dashboardData.arima_accuracy}%`
                          : "N/A"}
                      </p>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <p className="text-sm text-muted-foreground">Prophet Accuracy</p>
                      <p className="text-2xl font-bold text-primary">
                        {dashboardData.prophet_accuracy != null
                          ? `${dashboardData.prophet_accuracy}%`
                          : "N/A"}
                      </p>
                    </div>
                    <div className="p-4 border rounded-lg bg-destructive/5 border-destructive/50">
                      <p className="text-sm text-muted-foreground">Anomalies</p>
                      <p className="text-2xl font-bold text-destructive">
                        {dashboardData.anomalies_count}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Dashboard;
