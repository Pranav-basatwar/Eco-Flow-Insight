import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { Brain, TrendingUp, AlertTriangle, PlayCircle, CheckCircle2, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { trainingApi } from "@/utils/api";

interface Model {
  id: string;
  name: string;
  description: string;
  icon: any;
  selected: boolean;
}

export function ModelTrainingPanel() {
  const [models, setModels] = useState<Model[]>([
    {
      id: "arima",
      name: "ARIMA",
      description: "Time series forecasting for TDS, pH, TSS trends",
      icon: TrendingUp,
      selected: true,
    },
    {
      id: "prophet",
      name: "Prophet (Holt-Winters)",
      description: "Robust forecasting with seasonal patterns",
      icon: Brain,
      selected: true,
    },
    {
      id: "isolation_forest",
      name: "Isolation Forest",
      description: "Anomaly detection for outlier identification",
      icon: AlertTriangle,
      selected: true,
    },
  ]);

  const [isTraining, setIsTraining] = useState(false);
  const [progress, setProgress] = useState(0);
  const [trainingComplete, setTrainingComplete] = useState(false);
  const [trainingResult, setTrainingResult] = useState<any>(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  const toggleModel = (id: string) => {
    setModels(models.map((m) => (m.id === id ? { ...m, selected: !m.selected } : m)));
  };

  const startTraining = async () => {
    const selectedDatasetIds: number[] = JSON.parse(
      localStorage.getItem("selectedDatasetIds") || "[]"
    );
    const selectedModels = models.filter((m) => m.selected);

    if (selectedDatasetIds.length === 0) {
      toast({
        title: "No Dataset Selected",
        description: "Please select at least one dataset to train",
        variant: "destructive",
      });
      return;
    }

    if (selectedModels.length === 0) {
      toast({
        title: "No Model Selected",
        description: "Please select at least one model to train",
        variant: "destructive",
      });
      return;
    }

    setIsTraining(true);
    setProgress(0);
    setTrainingComplete(false);

    // Simulate progress while backend works
    const progressInterval = setInterval(() => {
      setProgress((prev) => Math.min(prev + 5, 90));
    }, 500);

    try {
      toast({ title: "Training started...", description: "Running ML models on your data" });

      const result = await trainingApi.start(
        selectedDatasetIds,
        selectedModels.map((m) => m.id)
      );

      clearInterval(progressInterval);
      setProgress(100);
      setTrainingResult(result);
      setTrainingComplete(true);

      // Count anomalies from results
      const isoResult = result.results?.find((r: any) => r.model_name === "isolation_forest");
      const anomalyCount = isoResult?.anomalies_detected || 0;

      toast({
        title: "Training Complete!",
        description: `Processed ${result.total_rows} rows and detected ${anomalyCount} anomalies.`,
      });
    } catch (error: any) {
      clearInterval(progressInterval);
      toast({
        title: "Training Failed",
        description: error.message || "An error occurred during training",
        variant: "destructive",
      });
    } finally {
      setIsTraining(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Configure ML Models</CardTitle>
        <CardDescription>Select models to train on your data</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          {models.map((model) => {
            const Icon = model.icon;
            return (
              <div
                key={model.id}
                className="flex items-start space-x-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <Checkbox checked={model.selected} onCheckedChange={() => toggleModel(model.id)} />
                <Icon className="h-6 w-6 text-primary mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-medium">{model.name}</h4>
                  <p className="text-sm text-muted-foreground mt-1">{model.description}</p>
                </div>
              </div>
            );
          })}
        </div>

        {isTraining && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Training Progress</span>
              <span className="font-medium">{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        )}

        <div className="flex gap-4">
          <Button
            onClick={startTraining}
            disabled={isTraining || models.filter((m) => m.selected).length === 0}
            className="flex-1"
            size="lg"
          >
            {isTraining ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Training Models...
              </>
            ) : (
              <>
                <PlayCircle className="mr-2 h-4 w-4" />
                Start Training
              </>
            )}
          </Button>

          {trainingComplete && (
            <Button onClick={() => navigate("/analysis")} size="lg" variant="outline">
              <CheckCircle2 className="mr-2 h-4 w-4" />
              View Results
            </Button>
          )}
        </div>

        {trainingComplete && trainingResult && (
          <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5" />
              <div>
                <p className="font-medium text-green-900 dark:text-green-100">Training Complete</p>
                <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                  {trainingResult.total_rows} data points processed across {JSON.parse(trainingResult.models_used || "[]").length} models.
                  Navigate to Analysis page to view forecasts and anomalies.
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
