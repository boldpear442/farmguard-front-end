import { Link, useParams } from "wouter";
import { useTranslation } from "@/hooks/use-translation";
import { useGetDisease, getGetDiseaseQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Leaf, AlertTriangle, Stethoscope, ShieldCheck, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

const severityConfig = {
  low: { en: "Low", ar: "منخفض", cls: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  medium: { en: "Medium", ar: "متوسط", cls: "bg-amber-100 text-amber-800 border-amber-200" },
  high: { en: "High", ar: "عالٍ", cls: "bg-orange-100 text-orange-800 border-orange-200" },
  critical: { en: "Critical", ar: "حرج", cls: "bg-red-100 text-red-800 border-red-200" },
} as const;

export default function DiseaseDetail() {
  const { id } = useParams<{ id: string }>();
  const { language } = useTranslation();
  const { data: disease, isLoading } = useGetDisease(parseInt(id, 10), {
    query: { enabled: !!id, queryKey: getGetDiseaseQueryKey(parseInt(id, 10)) },
  });

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10 space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (!disease) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10 text-center">
        <AlertTriangle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">{language === "ar" ? "المرض غير موجود" : "Disease not found"}</p>
        <Button asChild variant="ghost" className="mt-4"><Link href="/diseases">{language === "ar" ? "عودة" : "Back"}</Link></Button>
      </div>
    );
  }

  const sev = severityConfig[disease.severity as keyof typeof severityConfig] ?? severityConfig.medium;

  const sections = [
    {
      icon: AlertTriangle,
      titleEn: "Symptoms",
      titleAr: "الأعراض",
      items: language === "ar" ? disease.symptomsAr : disease.symptomsEn,
      color: "bg-amber-50 border-amber-200 dark:bg-amber-900/10 dark:border-amber-800",
    },
    {
      icon: Stethoscope,
      titleEn: "Treatment",
      titleAr: "العلاج",
      items: language === "ar" ? disease.treatmentAr : disease.treatmentEn,
      color: "bg-blue-50 border-blue-200 dark:bg-blue-900/10 dark:border-blue-800",
    },
    {
      icon: ShieldCheck,
      titleEn: "Prevention",
      titleAr: "الوقاية",
      items: language === "ar" ? disease.preventionAr : disease.preventionEn,
      color: "bg-emerald-50 border-emerald-200 dark:bg-emerald-900/10 dark:border-emerald-800",
    },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <Button asChild variant="ghost" size="sm" className="mb-6 -ml-2">
          <Link href="/diseases">
            <ArrowLeft className="h-4 w-4 mr-1" />
            {language === "ar" ? "العودة للدليل" : "Back to Guide"}
          </Link>
        </Button>

        <div className="flex items-start justify-between gap-4 mb-2">
          <h1 className="text-3xl font-bold">{language === "ar" ? disease.nameAr : disease.nameEn}</h1>
          <span className={`px-3 py-1 rounded-full border text-sm font-medium flex-shrink-0 ${sev.cls}`}>
            {language === "ar" ? sev.ar : sev.en}
          </span>
        </div>
        {language === "en" && <p className="text-muted-foreground mb-2">{disease.nameAr}</p>}

        {/* Affected Varieties */}
        <div className="flex flex-wrap gap-2 mb-6">
          {disease.affectedVarieties.map((v) => (
            <Badge key={v} variant="outline" className="gap-1">
              <Leaf className="h-3 w-3" />{v}
            </Badge>
          ))}
        </div>

        {/* Description */}
        <Card className="mb-6">
          <CardContent className="p-5">
            <p className="text-muted-foreground leading-relaxed">
              {language === "ar" ? disease.descriptionAr : disease.descriptionEn}
            </p>
          </CardContent>
        </Card>

        {/* Sections */}
        <div className="space-y-4">
          {sections.map((s) => (
            <Card key={s.titleEn} className={`border ${s.color}`}>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <s.icon className="h-5 w-5" />
                  {language === "ar" ? s.titleAr : s.titleEn}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {s.items.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <ChevronRight className="h-4 w-4 flex-shrink-0 mt-0.5 text-muted-foreground" />
                      {item}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
