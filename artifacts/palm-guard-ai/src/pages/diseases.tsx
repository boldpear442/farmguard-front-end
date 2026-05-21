import { useState } from "react";
import { Link } from "wouter";
import { useTranslation } from "@/hooks/use-translation";
import { useGetDiseases, getGetDiseasesQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Search, AlertTriangle, Leaf } from "lucide-react";
import { motion } from "framer-motion";

const severityConfig = {
  low: { en: "Low", ar: "منخفض", cls: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-200" },
  medium: { en: "Medium", ar: "متوسط", cls: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-200" },
  high: { en: "High", ar: "عالٍ", cls: "bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/30 dark:text-orange-200" },
  critical: { en: "Critical", ar: "حرج", cls: "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-200" },
} as const;

export default function Diseases() {
  const { language } = useTranslation();
  const [query, setQuery] = useState("");
  const { data: diseases, isLoading } = useGetDiseases({ query: { queryKey: getGetDiseasesQueryKey() } });

  const filtered = diseases?.filter((d) => {
    const q = query.toLowerCase();
    return (
      d.nameEn.toLowerCase().includes(q) ||
      d.nameAr.includes(q) ||
      d.descriptionEn.toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-2">
          <BookOpen className="h-7 w-7 text-primary" />
          <h1 className="text-3xl font-bold">{language === "ar" ? "دليل أمراض نخيل التمر" : "Date Palm Disease Guide"}</h1>
        </div>
        <p className="text-muted-foreground mb-8">
          {language === "ar"
            ? "دليل شامل للأمراض الشائعة التي تصيب نخيل التمر — أعراضها وعلاجاتها ووقايتها"
            : "A comprehensive guide to common date palm diseases — symptoms, treatments, and prevention"}
        </p>

        {/* Search */}
        <div className="relative mb-8 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            data-testid="input-search"
            className="pl-10"
            placeholder={language === "ar" ? "ابحث عن مرض..." : "Search diseases..."}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-48 w-full rounded-xl" />)}
          </div>
        ) : !filtered?.length ? (
          <div className="text-center py-20">
            <AlertTriangle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">{language === "ar" ? "لا توجد نتائج" : "No diseases found"}</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((d, i) => {
              const sev = severityConfig[d.severity as keyof typeof severityConfig] ?? severityConfig.medium;
              return (
                <motion.div key={d.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                  <Link href={`/diseases/${d.id}`}>
                    <Card data-testid={`card-disease-${d.id}`} className="h-full hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer border-border/60">
                      <CardHeader className="pb-2">
                        <div className="flex items-start justify-between gap-2">
                          <CardTitle className="text-base leading-tight">
                            {language === "ar" ? d.nameAr : d.nameEn}
                          </CardTitle>
                          <span className={`px-2 py-0.5 rounded-full border text-xs font-medium flex-shrink-0 ${sev.cls}`}>
                            {language === "ar" ? sev.ar : sev.en}
                          </span>
                        </div>
                        {language === "en" && <p className="text-xs text-muted-foreground">{d.nameAr}</p>}
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground line-clamp-3 mb-3">
                          {language === "ar" ? d.descriptionAr : d.descriptionEn}
                        </p>
                        {d.affectedVarieties.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {d.affectedVarieties.map((v) => (
                              <Badge key={v} variant="secondary" className="text-xs">
                                <Leaf className="h-2.5 w-2.5 mr-1" />{v}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
}
