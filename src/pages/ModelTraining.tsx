import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/dashboard/AppSidebar";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DatasetSelector } from "@/components/training/DatasetSelector";
import { ModelTrainingPanel } from "@/components/training/ModelTrainingPanel";
import { isAuthenticated } from "@/utils/api";

const ModelTraining = () => {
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
          <main className="flex-1 p-6 space-y-6">
            <div>
              <h2 className="text-3xl font-bold mb-2">Model Training</h2>
              <p className="text-muted-foreground">
                Select datasets and configure ML models for water quality analysis
              </p>
            </div>
            <DatasetSelector />
            <ModelTrainingPanel />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default ModelTraining;
