import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Play, Square, Download, Droplets, Activity, Beaker } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export function IoTSimulationPanel() {
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationData, setSimulationData] = useState<any[]>([]);
  const [currentReading, setCurrentReading] = useState({ tds: 450, ph: 7.2, tss: 85 });
  const { toast } = useToast();

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isSimulating) {
      interval = setInterval(() => {
        const newReading = {
          time: new Date().toLocaleTimeString(),
          tds: Math.round(430 + Math.random() * 40),
          ph: parseFloat((6.8 + Math.random() * 0.8).toFixed(1)),
          tss: Math.round(75 + Math.random() * 20),
        };
        
        setCurrentReading(newReading);
        setSimulationData(prev => [...prev.slice(-19), newReading]);
      }, 2000);
    }

    return () => clearInterval(interval);
  }, [isSimulating]);

  const startSimulation = () => {
    setIsSimulating(true);
    setSimulationData([]);
    toast({
      title: "Simulation Started",
      description: "IoT sensors are now collecting simulated data",
    });
  };

  const stopSimulation = () => {
    setIsSimulating(false);
    toast({
      title: "Simulation Stopped",
      description: `Collected ${simulationData.length} data points`,
    });
  };

  const exportData = () => {
    toast({
      title: "Export Started",
      description: "Simulated data will be downloaded as CSV",
    });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold mb-2">IoT Simulation Dashboard</h2>
          <p className="text-muted-foreground">Real-time water quality monitoring simulation</p>
        </div>
        <Badge variant={isSimulating ? "default" : "secondary"} className="text-sm px-4 py-2">
          {isSimulating ? "● Live" : "○ Idle"}
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-primary/20">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">TDS Level</CardTitle>
              <Droplets className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{currentReading.tds} <span className="text-base font-normal text-muted-foreground">ppm</span></div>
            <p className="text-xs text-muted-foreground mt-2">Total Dissolved Solids</p>
          </CardContent>
        </Card>

        <Card className="border-accent/20">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">pH Level</CardTitle>
              <Beaker className="h-4 w-4 text-accent" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{currentReading.ph}</div>
            <p className="text-xs text-muted-foreground mt-2">Acidity/Alkalinity</p>
          </CardContent>
        </Card>

        <Card className="border-orange-500/20">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">TSS Level</CardTitle>
              <Activity className="h-4 w-4 text-orange-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{currentReading.tss} <span className="text-base font-normal text-muted-foreground">mg/L</span></div>
            <p className="text-xs text-muted-foreground mt-2">Total Suspended Solids</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Simulation Controls</CardTitle>
          <CardDescription>Start or stop the IoT data collection simulation</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <Button
              onClick={startSimulation}
              disabled={isSimulating}
              className="flex-1"
            >
              <Play className="mr-2 h-4 w-4" />
              Start Simulation
            </Button>
            <Button
              onClick={stopSimulation}
              disabled={!isSimulating}
              variant="destructive"
              className="flex-1"
            >
              <Square className="mr-2 h-4 w-4" />
              Stop Simulation
            </Button>
            <Button
              onClick={exportData}
              disabled={simulationData.length === 0}
              variant="outline"
            >
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </Button>
          </div>
          
          <p className="text-sm text-muted-foreground">
            Data points collected: <span className="font-medium">{simulationData.length}</span>
          </p>
        </CardContent>
      </Card>

      {simulationData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Live Data Stream</CardTitle>
            <CardDescription>Real-time visualization of simulated sensor readings</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={simulationData.slice(-20)}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="time" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }} />
                <Line type="monotone" dataKey="tds" stroke="hsl(var(--primary))" strokeWidth={2} name="TDS" dot={false} />
                <Line type="monotone" dataKey="ph" stroke="hsl(var(--accent))" strokeWidth={2} name="pH" dot={false} />
                <Line type="monotone" dataKey="tss" stroke="#f59e0b" strokeWidth={2} name="TSS" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
