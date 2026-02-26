import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/dashboard/AppSidebar";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Bell, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { isAuthenticated, settingsApi } from "@/utils/api";

interface Thresholds {
  tds: number;
  tss: number;
  ph_min: number;
  ph_max: number;
}

const Settings = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [thresholds, setThresholds] = useState<Thresholds>({
    tds: 500,
    tss: 200,
    ph_min: 6.5,
    ph_max: 8.5,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate("/auth");
      return;
    }

    const loadThresholds = async () => {
      try {
        const data = await settingsApi.getThresholds();
        setThresholds(data);
      } catch {
        // Use defaults
      } finally {
        setIsLoading(false);
      }
    };

    loadThresholds();
  }, [navigate]);

  const handleSave = async () => {
    try {
      await settingsApi.updateThresholds(thresholds);
      toast({
        title: "Settings Saved",
        description: "Alert thresholds have been updated successfully",
      });
    } catch (error: any) {
      toast({
        title: "Save Failed",
        description: error.message || "Could not save settings",
        variant: "destructive",
      });
    }
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <DashboardHeader />
          <main className="flex-1 p-6 space-y-6 overflow-auto">
            <div>
              <h2 className="text-3xl font-bold mb-2">Settings</h2>
              <p className="text-muted-foreground">
                Configure system parameters and preferences
              </p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5 text-primary" />
                  Alert Thresholds
                </CardTitle>
                <CardDescription>
                  Set limits for water quality parameters
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {isLoading ? (
                  <p className="text-muted-foreground">Loading settings...</p>
                ) : (
                  <>
                    <div className="grid gap-6 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="tds">TDS Threshold (mg/L)</Label>
                        <Input
                          id="tds"
                          type="number"
                          value={thresholds.tds}
                          onChange={(e) =>
                            setThresholds({ ...thresholds, tds: Number(e.target.value) })
                          }
                        />
                        <p className="text-xs text-muted-foreground">
                          Alert when TDS exceeds this value
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="tss">TSS Threshold (mg/L)</Label>
                        <Input
                          id="tss"
                          type="number"
                          value={thresholds.tss}
                          onChange={(e) =>
                            setThresholds({ ...thresholds, tss: Number(e.target.value) })
                          }
                        />
                        <p className="text-xs text-muted-foreground">
                          Alert when TSS exceeds this value
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="phMin">pH Minimum</Label>
                        <Input
                          id="phMin"
                          type="number"
                          step="0.1"
                          value={thresholds.ph_min}
                          onChange={(e) =>
                            setThresholds({ ...thresholds, ph_min: Number(e.target.value) })
                          }
                        />
                        <p className="text-xs text-muted-foreground">
                          Alert when pH falls below this value
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="phMax">pH Maximum</Label>
                        <Input
                          id="phMax"
                          type="number"
                          step="0.1"
                          value={thresholds.ph_max}
                          onChange={(e) =>
                            setThresholds({ ...thresholds, ph_max: Number(e.target.value) })
                          }
                        />
                        <p className="text-xs text-muted-foreground">
                          Alert when pH exceeds this value
                        </p>
                      </div>
                    </div>

                    <Button onClick={handleSave} className="w-full md:w-auto">
                      <Save className="h-4 w-4 mr-2" />
                      Save Settings
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Settings;
