import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Brain, AlertTriangle, Calendar } from "lucide-react";
import { analysisApi } from "@/utils/api";

export function ModelMetrics() {
  const [metrics, setMetrics] = useState<any>(null);

  useEffect(() => {
    const loadMetrics = async () => {
      try {
        const data = await analysisApi.getMetrics();
        setMetrics(data);
      } catch {
        // No training results yet
      }
    };
    loadMetrics();
  }, []);

  if (!metrics?.models || Object.keys(metrics.models).length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Model Performance</CardTitle>
          <CardDescription>No training results available yet</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Train models first to see performance metrics here.
          </p>
        </CardContent>
      </Card>
    );
  }

  const modelIcons: any = {
    arima: TrendingUp,
    prophet: Brain,
    isolation_forest: AlertTriangle,
  };

  const modelNames = Object.keys(metrics.models);

  return (
    <div className="grid gap-6 md:grid-cols-3">
      {modelNames.map((modelId: string) => {
        const Icon = modelIcons[modelId] || TrendingUp;
        const modelMetrics = metrics.models[modelId];

        return (
          <Card key={modelId}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg capitalize flex items-center gap-2">
                  <Icon className="h-5 w-5 text-primary" />
                  {modelId.replace("_", " ")}
                </CardTitle>
                <Badge variant="outline" className="bg-green-50 dark:bg-green-950/20 text-green-700 dark:text-green-300 border-green-200 dark:border-green-800">
                  Trained
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {modelId === "isolation_forest" ? (
                <>
                  <div>
                    <p className="text-sm text-muted-foreground">Anomalies Detected</p>
                    <p className="text-2xl font-bold text-destructive">{modelMetrics.anomalies_detected}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Contamination Rate</p>
                    <p className="text-lg font-semibold">
                      {modelMetrics.contamination != null
                        ? `${(modelMetrics.contamination * 100).toFixed(1)}%`
                        : "N/A"}
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground">MSE</p>
                      <p className="text-sm font-semibold">
                        {modelMetrics.mse != null ? modelMetrics.mse.toFixed(3) : "N/A"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">RMSE</p>
                      <p className="text-sm font-semibold">
                        {modelMetrics.rmse != null ? modelMetrics.rmse.toFixed(3) : "N/A"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">MAE</p>
                      <p className="text-sm font-semibold">
                        {modelMetrics.mae != null ? modelMetrics.mae.toFixed(3) : "N/A"}
                      </p>
                    </div>
                  </div>
                  {modelMetrics.rmse != null && modelMetrics.rmse < 1 && (
                    <div className="pt-2 border-t">
                      <p className="text-xs text-muted-foreground">Model Accuracy</p>
                      <p className="text-lg font-bold text-green-600 dark:text-green-400">
                        {((1 - modelMetrics.rmse) * 100).toFixed(1)}%
                      </p>
                    </div>
                  )}
                </>
              )}
              <div className="pt-2 border-t text-xs text-muted-foreground flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {metrics.timestamp ? new Date(metrics.timestamp).toLocaleString() : "N/A"}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
