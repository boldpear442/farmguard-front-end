import { Link } from "wouter";
import { useTranslation } from "@/hooks/use-translation";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Leaf, Camera, BarChart2, BookOpen, ShieldCheck, Sprout } from "lucide-react";
import { motion } from "framer-motion";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.12, duration: 0.5, ease: "easeOut" } }),
};

export default function Home() {
  const { t, language } = useTranslation();
  const { isAuthenticated } = useAuth();

  const features = [
    { icon: Camera, titleEn: "Image Detection", titleAr: "كشف بالصورة", descEn: "Upload a photo of your palm frond and our AI will identify diseases instantly.", descAr: "ارفع صورة لسعفة نخيلك وسيحدد ذكاؤنا الاصطناعي الأمراض فوراً." },
    { icon: BarChart2, titleEn: "Feature Analysis", titleAr: "تحليل الخصائص", descEn: "Enter agronomic measurements — moisture, pH, canopy data — for a data-driven diagnosis.", descAr: "أدخل القياسات الزراعية — رطوبة، حموضة، بيانات المظلة — للحصول على تشخيص قائم على البيانات." },
    { icon: BookOpen, titleEn: "Disease Library", titleAr: "مكتبة الأمراض", descEn: "Browse our comprehensive guide to date palm diseases, symptoms, treatments, and prevention.", descAr: "تصفح دليلنا الشامل لأمراض نخيل التمر والأعراض والعلاجات والوقاية." },
    { icon: ShieldCheck, titleEn: "Protection Plans", titleAr: "خطط الحماية", descEn: "Receive actionable treatment steps and prevention protocols specific to your palm variety.", descAr: "احصل على خطوات علاجية قابلة للتنفيذ وبروتوكولات وقائية خاصة بصنف نخيلك." },
  ];

  const varieties = [
    { nameEn: "Swessy", nameAr: "سكري", color: "bg-amber-100 border-amber-300 text-amber-800 dark:bg-amber-900/30 dark:border-amber-700 dark:text-amber-200" },
    { nameEn: "Barhi", nameAr: "بره", color: "bg-emerald-100 border-emerald-300 text-emerald-800 dark:bg-emerald-900/30 dark:border-emerald-700 dark:text-emerald-200" },
    { nameEn: "Medjool", nameAr: "مجدول", color: "bg-orange-100 border-orange-300 text-orange-800 dark:bg-orange-900/30 dark:border-orange-700 dark:text-orange-200" },
  ];

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-secondary/10 py-24 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div initial="hidden" animate="visible" custom={0} variants={fadeUp}>
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-sm font-medium mb-6 border border-primary/20">
              <Sprout className="h-4 w-4" />
              <span>{language === "ar" ? "مدعوم بالذكاء الاصطناعي" : "AI-Powered Protection"}</span>
            </div>
          </motion.div>
          <motion.h1 initial="hidden" animate="visible" custom={1} variants={fadeUp} className="text-5xl md:text-7xl font-bold text-foreground tracking-tight mb-6">
            {language === "ar" ? "احمِ نخيل التمر الخاص بك" : t("home.hero.title")}
          </motion.h1>
          <motion.p initial="hidden" animate="visible" custom={2} variants={fadeUp} className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            {language === "ar" ? t("home.hero.subtitle") : "Expert agronomic AI in your pocket. Detect palm diseases early, get treatment plans, and protect your date harvest."}
          </motion.p>
          <motion.div initial="hidden" animate="visible" custom={3} variants={fadeUp} className="flex flex-col sm:flex-row gap-4 justify-center">
            {isAuthenticated ? (
              <>
                <Button asChild size="lg" className="text-base px-8">
                  <Link href="/detect/image">{language === "ar" ? "كشف بصورة" : "Detect by Image"}</Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="text-base px-8">
                  <Link href="/detect/features">{language === "ar" ? "كشف بالخصائص" : "Detect by Features"}</Link>
                </Button>
              </>
            ) : (
              <>
                <Button asChild size="lg" className="text-base px-8">
                  <Link href="/register">{language === "ar" ? "ابدأ مجاناً" : "Get Started Free"}</Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="text-base px-8">
                  <Link href="/diseases">{language === "ar" ? "تصفح الأمراض" : "Browse Disease Guide"}</Link>
                </Button>
              </>
            )}
          </motion.div>
        </div>
      </section>

      {/* Palm Varieties */}
      <section className="py-12 px-4 border-b border-border">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-sm text-muted-foreground mb-4">{language === "ar" ? "يدعم أصناف نخيل التمر" : "Supporting Date Palm Varieties"}</p>
          <div className="flex flex-wrap justify-center gap-3">
            {varieties.map((v) => (
              <span key={v.nameEn} className={`px-5 py-2 rounded-full border text-sm font-semibold ${v.color}`}>
                {language === "ar" ? v.nameAr : v.nameEn}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.h2 initial="hidden" whileInView="visible" viewport={{ once: true }} custom={0} variants={fadeUp} className="text-3xl font-bold text-center mb-4">
            {language === "ar" ? "كل ما تحتاجه لحماية محصولك" : "Everything You Need to Protect Your Crop"}
          </motion.h2>
          <motion.p initial="hidden" whileInView="visible" viewport={{ once: true }} custom={1} variants={fadeUp} className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            {language === "ar" ? "أدوات متكاملة تجمع الذكاء الاصطناعي مع الخبرة الزراعية" : "Integrated tools combining AI with decades of agricultural expertise"}
          </motion.p>
          <div className="grid md:grid-cols-2 gap-6">
            {features.map((f, i) => (
              <motion.div key={f.titleEn} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i} variants={fadeUp}>
                <Card className="h-full hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-border/60">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                        <f.icon className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg mb-2">{language === "ar" ? f.titleAr : f.titleEn}</h3>
                        <p className="text-muted-foreground text-sm leading-relaxed">{language === "ar" ? f.descAr : f.descEn}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      {!isAuthenticated && (
        <section className="py-20 px-4 bg-primary/5 border-y border-border">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} custom={0} variants={fadeUp} className="max-w-2xl mx-auto text-center">
            <Leaf className="h-12 w-12 text-primary mx-auto mb-6" />
            <h2 className="text-3xl font-bold mb-4">{language === "ar" ? "هل أنت مستعد لحماية نخيلك؟" : "Ready to Protect Your Palms?"}</h2>
            <p className="text-muted-foreground mb-8">{language === "ar" ? "انضم إلى المزارعين الذين يثقون في PalmGuardAI لحماية محاصيلهم." : "Join farmers who trust PalmGuardAI to safeguard their date harvests."}</p>
            <Button asChild size="lg" className="px-10">
              <Link href="/register">{language === "ar" ? "إنشاء حساب مجاني" : "Create Free Account"}</Link>
            </Button>
          </motion.div>
        </section>
      )}
    </div>
  );
}
