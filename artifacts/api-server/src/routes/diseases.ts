import { Router, type IRouter } from "express";
import { db, diseasesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { GetDiseaseParams, GetDiseasesResponse, GetDiseaseResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/diseases", async (_req, res): Promise<void> => {
  const diseases = await db.select().from(diseasesTable).orderBy(diseasesTable.id);
  res.json(GetDiseasesResponse.parse(diseases.map(d => ({
    id: d.id,
    nameEn: d.nameEn,
    nameAr: d.nameAr,
    descriptionEn: d.descriptionEn,
    descriptionAr: d.descriptionAr,
    symptomsEn: d.symptomsEn,
    symptomsAr: d.symptomsAr,
    treatmentEn: d.treatmentEn,
    treatmentAr: d.treatmentAr,
    preventionEn: d.preventionEn,
    preventionAr: d.preventionAr,
    affectedVarieties: d.affectedVarieties,
    severity: d.severity,
    imageUrl: d.imageUrl,
  }))));
});

router.get("/diseases/:id", async (req, res): Promise<void> => {
  const params = GetDiseaseParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [disease] = await db.select().from(diseasesTable).where(eq(diseasesTable.id, params.data.id)).limit(1);
  if (!disease) {
    res.status(404).json({ error: "Disease not found" });
    return;
  }

  res.json(GetDiseaseResponse.parse({
    id: disease.id,
    nameEn: disease.nameEn,
    nameAr: disease.nameAr,
    descriptionEn: disease.descriptionEn,
    descriptionAr: disease.descriptionAr,
    symptomsEn: disease.symptomsEn,
    symptomsAr: disease.symptomsAr,
    treatmentEn: disease.treatmentEn,
    treatmentAr: disease.treatmentAr,
    preventionEn: disease.preventionEn,
    preventionAr: disease.preventionAr,
    affectedVarieties: disease.affectedVarieties,
    severity: disease.severity,
    imageUrl: disease.imageUrl,
  }));
});

export default router;
