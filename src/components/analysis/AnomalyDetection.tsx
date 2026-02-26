import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertTriangle, TrendingUp, TrendingDown } from "lucide-react";
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

// Mock anomaly data
const anomalies = [
  { id: 1, timestamp: "2024-01-15 14:32", parameter: "TDS", value: 520, expected: 445, severity: "high", deviation: "+16.9%" },
  { id: 2, timestamp: "2024-01-16 08:15", parameter: "pH", value: 8.9, expected: 7.2, severity: "high", deviation: "+23.6%" },
  { id: 3, timestamp: "2024-01-17 11:45", parameter: "TSS", value: 125, expected: 85, severity: "medium", deviation: "+47.1%" },
  { id: 4, timestamp: "2024-01-18 16:20", parameter: "TDS", value: 510, expected: 448, severity: "medium", deviation: "+13.8%" },
  { id: 5, timestamp: "2024-01-19 09:30", parameter: "pH", value: 6.1, expected: 7.1, severity: "medium", deviation: "-14.1%" },
];

// Scatter plot data for anomaly visualization
const scatterData = [
  // Normal points
  ...Array.from({ length: 30 }, (_, i) => ({
    index: i,
    value: 420 + Math.random() * 40,
    anomaly: false,
  })),
  // Anomalies
  { index: 15, value: 520, anomaly: true },
  { index: 22, value: 510, anomaly: true },
  { index: 28, value: 505, anomaly: true },
];

const getSeverityColor = (severity: string) => {
  switch (severity) {
    case "high":
      return "destructive";
    case "medium":
      return "default";
    default:
      return "secondary";
  }
};

export function AnomalyDetection() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            Anomaly Detection Results
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis dataKey="index" name="Time Index" />
              <YAxis dataKey="value" name="TDS Value" domain={[400, 550]} />
              <Tooltip
                cursor={{ strokeDasharray: "3 3" }}
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                }}
              />
              <Scatter name="Data Points" data={scatterData} fill="hsl(var(--primary))">
                {scatterData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.anomaly ? "hsl(var(--destructive))" : "hsl(var(--primary))"} />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Detected Anomalies</CardTitle>
            <Badge variant="destructive" className="text-base px-3 py-1">
              {anomalies.length} Anomalies Found
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>Parameter</TableHead>
                <TableHead>Value</TableHead>
                <TableHead>Expected</TableHead>
                <TableHead>Deviation</TableHead>
                <TableHead>Severity</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {anomalies.map((anomaly) => (
                <TableRow key={anomaly.id} className="hover:bg-muted/50">
                  <TableCell className="font-mono text-sm">{anomaly.timestamp}</TableCell>
                  <TableCell className="font-semibold">{anomaly.parameter}</TableCell>
                  <TableCell className="text-destructive font-bold">{anomaly.value}</TableCell>
                  <TableCell className="text-muted-foreground">{anomaly.expected}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      {anomaly.deviation.startsWith("+") ? (
                        <TrendingUp className="h-4 w-4 text-destructive" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-destructive" />
                      )}
                      <span className="font-semibold">{anomaly.deviation}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getSeverityColor(anomaly.severity) as any}>{anomaly.severity}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
