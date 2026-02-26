import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Upload, FileSpreadsheet, CheckCircle2, AlertCircle, CloudUpload } from "lucide-react";
import { datasetApi } from "@/utils/api";

export function FileUploadSection() {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadComplete, setUploadComplete] = useState(false);
  const [uploadResult, setUploadResult] = useState<any>(null);
  const [isDragging, setIsDragging] = useState(false);
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setUploadComplete(false);
      setUploadResult(null);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
      setUploadComplete(false);
      setUploadResult(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast({ title: "No File Selected", description: "Please select a CSV or Excel file to upload", variant: "destructive" });
      return;
    }
    setIsUploading(true);
    try {
      const result = await datasetApi.upload(file);
      setUploadResult(result);
      setIsUploading(false);
      setUploadComplete(true);
      toast({ title: "Upload Successful", description: `${result.name} — ${result.row_count} rows stored` });
    } catch (error: any) {
      console.error("Upload error:", error);
      toast({ title: "Upload Failed", description: error.message || "An error occurred during upload", variant: "destructive" });
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-1">Data Upload</h2>
        <p className="text-sm text-muted-foreground">
          Import your water quality datasets for analysis
        </p>
      </div>

      <Card className="border-border/60">
        <CardHeader className="pb-4">
          <CardTitle className="text-base">Upload Dataset</CardTitle>
          <CardDescription>
            Drag and drop or browse to select your data file
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Drop Zone */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`
              relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 cursor-pointer
              ${isDragging
                ? "border-emerald-500 bg-emerald-500/5"
                : file
                  ? "border-emerald-500/40 bg-emerald-50/50"
                  : "border-border hover:border-muted-foreground/30 hover:bg-muted/30"
              }
            `}
            onClick={() => document.getElementById("file-input")?.click()}
          >
            <input
              id="file-input"
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileChange}
              className="hidden"
            />

            {file ? (
              <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                  <FileSpreadsheet className="w-6 h-6 text-emerald-600" />
                </div>
                <p className="text-sm font-medium text-foreground">{file.name}</p>
                <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center">
                  <CloudUpload className="w-6 h-6 text-muted-foreground" />
                </div>
                <p className="text-sm text-foreground font-medium">
                  Drop your file here or <span className="text-primary underline">browse</span>
                </p>
                <p className="text-xs text-muted-foreground">CSV, XLSX, or XLS up to 50MB</p>
              </div>
            )}
          </div>

          {/* Upload Button */}
          <Button
            onClick={handleUpload}
            disabled={!file || isUploading}
            className="w-full h-10 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-sm"
          >
            {isUploading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Processing...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Upload className="h-4 w-4" />
                Upload & Process
              </span>
            )}
          </Button>

          {/* Success State */}
          {uploadComplete && uploadResult && (
            <div className="flex items-start gap-3 p-4 rounded-lg bg-emerald-50 border border-emerald-200">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-emerald-900">Upload Complete</p>
                <p className="text-xs text-emerald-700 mt-0.5">
                  {uploadResult.name} — {uploadResult.row_count} rows stored. You can now train ML models on this data.
                </p>
              </div>
            </div>
          )}

          {/* Requirements */}
          <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50 border border-border/40">
            <AlertCircle className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
            <div className="text-xs text-muted-foreground space-y-1">
              <p className="font-medium text-foreground/70">File Requirements</p>
              <ul className="space-y-0.5">
                <li>• Columns: timestamp, TDS, pH, TSS (or similar names)</li>
                <li>• Formats: CSV, Excel (.xlsx, .xls)</li>
                <li>• Data should be in chronological order</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
