import { useState, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useTranslation } from "@/hooks/use-translation";
import { useDetectByImage } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Loader2, Upload, Camera, CheckCircle2, AlertTriangle, AlertCircle, Info } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect } from "react";

type DetectionResult = {
  detectedDisease: string;
  confidence: number;
  urgencyLevel: number;
  recommendations: string[];
  treatmentSteps: string[];
  imageUrl?: string | null;
  recordId?: number | null;
};

function UrgencyBadge({ level, lang }: { level: number; lang: string }) {
  const config = {
    1: { en: "Healthy", ar: "سليمة", icon: CheckCircle2, cls: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-200" },
    2: { en: "Low", ar: "منخفض", icon: Info, cls: "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-200" },
    3: { en: "Medium", ar: "متوسط", icon: AlertCircle, cls: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-200" },
    4: { en: "High", ar: "عالٍ", icon: AlertTriangle, cls: "bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/30 dark:text-orange-200" },
    5: { en: "Critical", ar: "حرج", icon: AlertTriangle, cls: "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-200" },
  } as const;
  const c = config[level as keyof typeof config] ?? config[3];
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-sm font-medium ${c.cls}`}>
      <c.icon className="h-4 w-4" />
      {lang === "ar" ? c.ar : c.en}
    </span>
  );
}

export default function DetectImage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { language } = useTranslation();
  const [, setLocation] = useLocation();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [variety, setVariety] = useState<string>("");
  const [result, setResult] = useState<DetectionResult | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const detectMutation = useDetectByImage();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) setLocation("/login");
  }, [isAuthenticated, authLoading, setLocation]);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) return;
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setResult(null);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleDetect = () => {
    if (!selectedFile) return;
    const formData = new FormData();
    formData.append("image", selectedFile);
    if (variety) formData.append("palmVariety", variety);
    detectMutation.mutate({ data: formData as unknown as { image: Blob; palmVariety?: "swessy" | "barhy" | "magdool" } }, {
      onSuccess: (data) => setResult(data),
    });
  };

  const varieties = [
    { value: "swessy", en: "Swessy (Sukkari)", ar: "سكري" },
    { value: "barhy", en: "Barhi", ar: "بره" },
    { value: "magdool", en: "Medjool", ar: "مجدول" },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold mb-1">{language === "ar" ? "الكشف بالصورة" : "Image Detection"}</h1>
        <p className="text-muted-foreground mb-8">{language === "ar" ? "ارفع صورة سعفة النخيل للتشخيص" : "Upload a palm frond or tree photo for AI diagnosis"}</p>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Upload Panel */}
          <div className="space-y-4">
            <Card>
              <CardContent className="p-4">
                <div
                  className={`border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer ${isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/60 hover:bg-muted/30"}`}
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {previewUrl ? (
                    <img src={previewUrl} alt="Preview" className="max-h-48 mx-auto rounded-lg object-contain mb-3" />
                  ) : (
                    <div className="flex flex-col items-center gap-3 text-muted-foreground">
                      <Upload className="h-12 w-12" />
                      <div>
                        <p className="font-medium">{language === "ar" ? "اسحب الصورة هنا" : "Drop image here"}</p>
                        <p className="text-sm">{language === "ar" ? "أو انقر للاختيار" : "or click to browse"}</p>
                      </div>
                    </div>
                  )}
                  <input ref={fileInputRef} type="file" accept="image/*" className="hidden" data-testid="input-image" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
                </div>

                {selectedFile && (
                  <p className="text-xs text-muted-foreground mt-2 text-center">{selectedFile.name}</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <label className="text-sm font-medium mb-2 block">
                  {language === "ar" ? "صنف النخلة (اختياري)" : "Palm Variety (optional)"}
                </label>
                <Select value={variety} onValueChange={setVariety}>
                  <SelectTrigger data-testid="select-variety">
                    <SelectValue placeholder={language === "ar" ? "اختر الصنف" : "Select variety"} />
                  </SelectTrigger>
                  <SelectContent>
                    {varieties.map((v) => (
                      <SelectItem key={v.value} value={v.value}>
                        {language === "ar" ? v.ar : v.en}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            <Button
              data-testid="button-detect"
              size="lg"
              className="w-full"
              disabled={!selectedFile || detectMutation.isPending}
              onClick={handleDetect}
            >
              {detectMutation.isPending ? (
                <><Loader2 className="h-4 w-4 animate-spin mr-2" />{language === "ar" ? "جاري التحليل..." : "Analyzing..."}</>
              ) : (
                <><Camera className="h-4 w-4 mr-2" />{language === "ar" ? "تشخيص الصورة" : "Diagnose Image"}</>
              )}
            </Button>
          </div>

          {/* Results Panel */}
          <AnimatePresence mode="wait">
            {result ? (
              <motion.div key="result" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="space-y-4">
                <Card className="border-primary/20">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">{language === "ar" ? "نتيجة التشخيص" : "Diagnosis Result"}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">{language === "ar" ? "المرض المكتشف" : "Detected Disease"}</p>
                      <p className="text-xl font-bold">{result.detectedDisease}</p>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-sm text-muted-foreground">{language === "ar" ? "الثقة" : "Confidence"}</p>
                        <span className="text-sm font-medium">{Math.round(result.confidence * 100)}%</span>
                      </div>
                      <Progress value={result.confidence * 100} className="h-2" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">{language === "ar" ? "مستوى الإلحاح" : "Urgency Level"}</p>
                      <UrgencyBadge level={result.urgencyLevel} lang={language} />
                    </div>
                  </CardContent>
                </Card>

                {result.recommendations.length > 0 && (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">{language === "ar" ? "التوصيات" : "Recommendations"}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {result.recommendations.map((r, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm">
                            <span className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs flex-shrink-0 mt-0.5">{i + 1}</span>
                            {r}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}

                {result.treatmentSteps.length > 0 && (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">{language === "ar" ? "خطوات العلاج" : "Treatment Steps"}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ol className="space-y-2">
                        {result.treatmentSteps.map((s, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm">
                            <span className="w-5 h-5 rounded-full bg-secondary/20 text-secondary-foreground flex items-center justify-center text-xs flex-shrink-0 mt-0.5 font-bold">{i + 1}</span>
                            {s}
                          </li>
                        ))}
                      </ol>
                    </CardContent>
                  </Card>
                )}
              </motion.div>
            ) : (
              <motion.div key="placeholder" className="flex items-center justify-center h-full min-h-48">
                <div className="text-center text-muted-foreground">
                  <Camera className="h-16 w-16 mx-auto mb-4 opacity-30" />
                  <p>{language === "ar" ? "نتائج التشخيص ستظهر هنا" : "Detection results will appear here"}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
