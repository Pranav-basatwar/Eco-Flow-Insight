import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const mockData = [
  { time: "00:00", tds: 420, ph: 7.1, tss: 78 },
  { time: "04:00", tds: 435, ph: 7.0, tss: 82 },
  { time: "08:00", tds: 445, ph: 7.2, tss: 85 },
  { time: "12:00", tds: 450, ph: 7.3, tss: 88 },
  { time: "16:00", tds: 448, ph: 7.2, tss: 86 },
  { time: "20:00", tds: 442, ph: 7.1, tss: 83 },
];

export function DataVisualization() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Water Quality Trends</CardTitle>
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
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={mockData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="time" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }} />
                <Legend />
                <Line type="monotone" dataKey="tds" stroke="hsl(var(--primary))" strokeWidth={2} name="TDS (ppm)" />
                <Line type="monotone" dataKey="ph" stroke="hsl(var(--accent))" strokeWidth={2} name="pH" />
                <Line type="monotone" dataKey="tss" stroke="#f59e0b" strokeWidth={2} name="TSS (mg/L)" />
              </LineChart>
            </ResponsiveContainer>
          </TabsContent>

          <TabsContent value="tds" className="mt-6">
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={mockData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }} />
                <Legend />
                <Line type="monotone" dataKey="tds" stroke="hsl(var(--primary))" strokeWidth={3} name="TDS (ppm)" />
              </LineChart>
            </ResponsiveContainer>
          </TabsContent>

          <TabsContent value="ph" className="mt-6">
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={mockData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }} />
                <Legend />
                <Line type="monotone" dataKey="ph" stroke="hsl(var(--accent))" strokeWidth={3} name="pH" />
              </LineChart>
            </ResponsiveContainer>
          </TabsContent>

          <TabsContent value="tss" className="mt-6">
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={mockData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }} />
                <Legend />
                <Line type="monotone" dataKey="tss" stroke="#f59e0b" strokeWidth={3} name="TSS (mg/L)" />
              </LineChart>
            </ResponsiveContainer>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
