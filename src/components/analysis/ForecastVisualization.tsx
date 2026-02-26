import { useEffect, useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from "recharts";
import { analysisApi } from "@/utils/api";

export function ForecastVisualization() {
  const [forecastData, setForecastData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadForecast = async () => {
      try {
        const data = await analysisApi.getForecast();
        setForecastData(data);
      } catch {
        // No training results
      } finally {
        setLoading(false);
      }
    };
    loadForecast();
  }, []);

  const chartData = useMemo(() => {
    if (!forecastData) return [];

    const { historical, forecasts } = forecastData;

    // Build historical points
    const histPoints = historical.map((h: any, idx: number) => ({
      time: `T-${historical.length - idx}`,
      tds: h.tds,
      ph: h.ph,
      tss: h.tss,
      type: "historical",
    }));

    // Group forecasts by period (use arima forecasts as primary)
    const forecastMap: Record<number, any> = {};
    forecasts.forEach((f: any) => {
      if (!forecastMap[f.period_index]) {
        forecastMap[f.period_index] = {
          time: f.date_label,
          type: "forecast",
        };
      }
      const key = `${f.parameter.toLowerCase()}_forecast`;
      forecastMap[f.period_index][key] = f.value;
    });

    const fcPoints = Object.values(forecastMap).sort(
      (a: any, b: any) => parseInt(a.time.replace("T+", "")) - parseInt(b.time.replace("T+", ""))
    );

    return [...histPoints, ...fcPoints];
  }, [forecastData]);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Forecast Results</CardTitle>
          <CardDescription>Loading...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (!forecastData || chartData.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Forecast Results</CardTitle>
          <CardDescription>No training data available</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12 text-muted-foreground">
            <p>Please train models first to view forecasts</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Forecast Results - Next 7 Time Periods</CardTitle>
        <CardDescription>ARIMA & Prophet model predictions based on trained data</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-4">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="tds">TDS</TabsTrigger>
            <TabsTrigger value="ph">pH</TabsTrigger>
            <TabsTrigger value="tss">TSS</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-6">
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="time" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }} />
                <Legend />
                <ReferenceLine x="T+1" stroke="hsl(var(--destructive))" strokeDasharray="5 5" label="Now" />
                <Line type="monotone" dataKey="tds" stroke="hsl(var(--primary))" strokeWidth={2} name="TDS (Historical)" />
                <Line type="monotone" dataKey="ph" stroke="hsl(var(--accent))" strokeWidth={2} name="pH (Historical)" />
                <Line type="monotone" dataKey="tss" stroke="#f59e0b" strokeWidth={2} name="TSS (Historical)" />
                <Line type="monotone" dataKey="tds_forecast" stroke="hsl(var(--primary))" strokeWidth={2} strokeDasharray="5 5" name="TDS (Forecast)" />
                <Line type="monotone" dataKey="ph_forecast" stroke="hsl(var(--accent))" strokeWidth={2} strokeDasharray="5 5" name="pH (Forecast)" />
                <Line type="monotone" dataKey="tss_forecast" stroke="#f59e0b" strokeWidth={2} strokeDasharray="5 5" name="TSS (Forecast)" />
              </LineChart>
            </ResponsiveContainer>
          </TabsContent>

          <TabsContent value="tds" className="mt-6">
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }} />
                <Legend />
                <ReferenceLine x="T+1" stroke="hsl(var(--destructive))" strokeDasharray="5 5" label="Now" />
                <Line type="monotone" dataKey="tds" stroke="hsl(var(--primary))" strokeWidth={3} name="TDS (Historical)" />
                <Line type="monotone" dataKey="tds_forecast" stroke="hsl(var(--primary))" strokeWidth={3} strokeDasharray="5 5" name="TDS (Forecast)" />
              </LineChart>
            </ResponsiveContainer>
          </TabsContent>

          <TabsContent value="ph" className="mt-6">
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="time" />
                <YAxis domain={[6, 9]} />
                <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }} />
                <Legend />
                <ReferenceLine x="T+1" stroke="hsl(var(--destructive))" strokeDasharray="5 5" label="Now" />
                <ReferenceLine y={6.5} stroke="hsl(var(--destructive))" strokeDasharray="3 3" label="Min" />
                <ReferenceLine y={8.5} stroke="hsl(var(--destructive))" strokeDasharray="3 3" label="Max" />
                <Line type="monotone" dataKey="ph" stroke="hsl(var(--accent))" strokeWidth={3} name="pH (Historical)" />
                <Line type="monotone" dataKey="ph_forecast" stroke="hsl(var(--accent))" strokeWidth={3} strokeDasharray="5 5" name="pH (Forecast)" />
              </LineChart>
            </ResponsiveContainer>
          </TabsContent>

          <TabsContent value="tss" className="mt-6">
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }} />
                <Legend />
                <ReferenceLine x="T+1" stroke="hsl(var(--destructive))" strokeDasharray="5 5" label="Now" />
                <Line type="monotone" dataKey="tss" stroke="#f59e0b" strokeWidth={3} name="TSS (Historical)" />
                <Line type="monotone" dataKey="tss_forecast" stroke="#f59e0b" strokeWidth={3} strokeDasharray="5 5" name="TSS (Forecast)" />
              </LineChart>
            </ResponsiveContainer>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
