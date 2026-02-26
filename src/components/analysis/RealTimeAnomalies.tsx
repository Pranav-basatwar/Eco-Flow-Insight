import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Droplets, FlaskConical, TestTube, Download } from "lucide-react";
import { analysisApi } from "@/utils/api";
import { useToast } from "@/hooks/use-toast";

const paramIcons: Record<string, any> = {
  TDS: Droplets,
  pH: FlaskConical,
  TSS: TestTube,
};

export function RealTimeAnomalies() {
  const { toast } = useToast();
  const [anomalyData, setAnomalyData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAnomalies = async () => {
      try {
        const data = await analysisApi.getAnomalies();
        setAnomalyData(data);
      } catch {
        // No training results
      } finally {
        setLoading(false);
      }
    };
    loadAnomalies();
  }, []);

  if (loading || !anomalyData) return null;

  const getSeverityVariant = (severity: string): "destructive" | "default" => {
    return severity === "high" ? "destructive" : "default";
  };

  const handleDownloadReport = async () => {
    try {
      await analysisApi.downloadReport();
      toast({
        title: "Report Downloaded",
        description: "Anomalies report has been exported successfully",
      });
    } catch (error: any) {
      toast({
        title: "Download Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Detected Anomalies
            </CardTitle>
            <CardDescription>
              Outliers identified by Isolation Forest model ({anomalyData.total_count} total found)
            </CardDescription>
          </div>
          <Button onClick={handleDownloadReport} variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Download Report
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {anomalyData.anomalies.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <AlertTriangle className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No anomalies detected in the current dataset</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Parameter</TableHead>
                <TableHead>Value</TableHead>
                <TableHead>Deviation</TableHead>
                <TableHead>Severity</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {anomalyData.anomalies.map((anomaly: any) => {
                const Icon = paramIcons[anomaly.parameter] || AlertTriangle;
                return (
                  <TableRow key={anomaly.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4" />
                        {anomaly.parameter}
                      </div>
                    </TableCell>
                    <TableCell className="font-mono">{anomaly.value.toFixed(2)}</TableCell>
                    <TableCell className="font-mono">{anomaly.deviation.toFixed(2)}</TableCell>
                    <TableCell>
                      <Badge variant={getSeverityVariant(anomaly.severity)}>
                        {anomaly.severity.toUpperCase()}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
