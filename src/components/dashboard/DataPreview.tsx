import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Droplets, FlaskConical, TestTube } from "lucide-react";
import { analysisApi } from "@/utils/api";

export function DataPreview() {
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

  if (!metrics?.statistics || Object.keys(metrics.statistics).length === 0) {
    return null;
  }

  const params = [
    { name: "TDS", icon: Droplets, unit: "mg/L" },
    { name: "pH", icon: FlaskConical, unit: "" },
    { name: "TSS", icon: TestTube, unit: "mg/L" },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Water Quality Parameters</CardTitle>
        <CardDescription>Statistical overview from analyzed datasets</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Parameter</TableHead>
              <TableHead>Mean</TableHead>
              <TableHead>Min</TableHead>
              <TableHead>Max</TableHead>
              <TableHead>Std Dev</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {params.map((param) => {
              const stats = metrics.statistics[param.name];
              const Icon = param.icon;

              if (!stats) return null;

              return (
                <TableRow key={param.name}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4 text-primary" />
                      {param.name}
                    </div>
                  </TableCell>
                  <TableCell>{stats.mean.toFixed(2)} {param.unit}</TableCell>
                  <TableCell>{stats.min.toFixed(2)} {param.unit}</TableCell>
                  <TableCell>{stats.max.toFixed(2)} {param.unit}</TableCell>
                  <TableCell>{stats.std.toFixed(2)}</TableCell>
                  <TableCell>
                    <Badge variant="default">Normal</Badge>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
