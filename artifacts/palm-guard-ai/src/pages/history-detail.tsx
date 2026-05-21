import { useEffect } from "react";
import { Link, useLocation, useParams } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useTranslation } from "@/hooks/use-translation";
import { useGetHistoryItem, getGetHistoryItemQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Camera, BarChart2, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";

export default function HistoryDetail() {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { language } = useTranslation();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) setLocation("/login");
  }, [isAuthenticated, authLoading, setLocation]);

  const { data: record, isLoading } = useGetHistoryItem(parseInt(id, 10), {
    query: { enabled: isAuthenticated && !!id, queryKey: getGetHistoryItemQueryKey(parseInt(id, 10)) },
  });

  if (isLoading) return (
    <div className="max-w-2xl mx-auto px-4 py-10 space-y-4">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-32 w-full" />
    </div>
  );

  if (!record) return (
    <div className="max-w-2xl mx-auto px-4 py-10 text-center">
      <AlertTriangle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
      <p className="text-muted-foreground">{language === "ar" ? "السجل غير موجود" : "Record not found"}</p>
      <Button asChild variant="ghost" className="mt-4"><Link href="/history">{language === "ar" ? "عودة" : "Back"}</Link></Button>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <Button asChild variant="ghost" size="sm" className="mb-6 -ml-2">
          <Link href="/history"><ArrowLeft className="h-4 w-4 mr-1" />{language === "ar" ? "العودة للسجل" : "Back to History"}</Link>
        </Button>

        <div className="flex items-center gap-3 mb-6">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${record.detectionType === "image" ? "bg-primary/10" : "bg-secondary/10"}`}>
            {record.detectionType === "image" ? <Camera className="h-6 w-6 text-primary" /> : <BarChart2 className="h-6 w-6 text-secondary" />}
          </div>
          <div>
            <h1 className="text-2xl font-bold">{record.detectedDisease}</h1>
            <p className="text-muted-foreground text-sm">
              {format(new Date(record.createdAt), "PPP")}
              {record.palmVariety && ` · ${record.palmVariety}`}
            </p>
          </div>
        </div>

        <Card className="mb-4 border-primary/20">
          <CardContent className="p-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">{language === "ar" ? "نوع الكشف" : "Detection Type"}</p>
                <Badge variant="outline" className="capitalize">{record.detectionType}</Badge>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">{language === "ar" ? "مستوى الإلحاح" : "Urgency Level"}</p>
                <span className="font-semibold">{record.urgencyLevel}/5</span>
              </div>
              <div className="col-span-2">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs text-muted-foreground">{language === "ar" ? "الثقة" : "Confidence"}</p>
                  <span className="text-xs font-medium">{Math.round(record.confidence * 100)}%</span>
                </div>
                <Progress value={record.confidence * 100} className="h-2" />
              </div>
            </div>
          </CardContent>
        </Card>

        {record.recommendations.length > 0 && (
          <Card className="mb-4">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">{language === "ar" ? "التوصيات" : "Recommendations"}</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {record.recommendations.map((r, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <span className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs flex-shrink-0 mt-0.5">{i + 1}</span>
                    {r}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {record.treatmentSteps.length > 0 && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">{language === "ar" ? "خطوات العلاج" : "Treatment Steps"}</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-2">
                {record.treatmentSteps.map((s, i) => (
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
    </div>
  );
}
