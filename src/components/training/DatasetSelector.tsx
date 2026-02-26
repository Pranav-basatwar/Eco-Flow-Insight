import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { FileSpreadsheet, Calendar, Trash2 } from "lucide-react";
import { datasetApi } from "@/utils/api";
import { useToast } from "@/hooks/use-toast";

interface Dataset {
  id: number;
  name: string;
  upload_date: string;
  row_count: number;
  selected: boolean;
}

export function DatasetSelector() {
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const loadDatasets = async () => {
    try {
      const response = await datasetApi.list();
      setDatasets(
        response.datasets.map((ds: any) => ({ ...ds, selected: false }))
      );
    } catch (error: any) {
      console.error("Failed to load datasets:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDatasets();
  }, []);

  const toggleDataset = (id: number) => {
    setDatasets(datasets.map((d) =>
      d.id === id ? { ...d, selected: !d.selected } : d
    ));
  };

  const handleDelete = async (id: number) => {
    try {
      await datasetApi.delete(id);
      setDatasets(datasets.filter((d) => d.id !== id));
      toast({ title: "Dataset Deleted", description: "Dataset removed successfully" });
    } catch (error: any) {
      toast({ title: "Delete Failed", description: error.message, variant: "destructive" });
    }
  };

  // Expose selected dataset IDs for training
  useEffect(() => {
    const selectedIds = datasets.filter((d) => d.selected).map((d) => d.id);
    localStorage.setItem("selectedDatasetIds", JSON.stringify(selectedIds));
  }, [datasets]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Select Datasets for Training</CardTitle>
        <CardDescription>
          Choose one or more datasets to train the ML models
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>Loading datasets...</p>
          </div>
        ) : datasets.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <FileSpreadsheet className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p className="text-lg font-medium">No datasets uploaded yet</p>
            <p className="text-sm mt-1">Upload your water quality data from the Upload page</p>
          </div>
        ) : (
          <div className="space-y-4">
            {datasets.map((dataset) => (
              <div
                key={dataset.id}
                className="flex items-center space-x-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <Checkbox
                  checked={dataset.selected}
                  onCheckedChange={() => toggleDataset(dataset.id)}
                />
                <FileSpreadsheet className="h-8 w-8 text-primary" />
                <div className="flex-1">
                  <h4 className="font-medium">{dataset.name}</h4>
                  <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(dataset.upload_date).toLocaleDateString()}
                    </span>
                    <Badge variant="outline">{dataset.row_count} rows</Badge>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(dataset.id)}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}

        {datasets.length > 0 && datasets.filter(d => d.selected).length > 0 && (
          <div className="mt-4 p-3 bg-primary/10 border border-primary/20 rounded-lg">
            <p className="text-sm font-medium">
              {datasets.filter(d => d.selected).length} dataset(s) selected for training
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
