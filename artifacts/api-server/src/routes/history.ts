import { Router, type IRouter } from "express";
import { db, detectionsTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { GetDashboardStatsResponse, GetHistoryResponse, GetHistoryItemParams, GetHistoryItemResponse } from "@workspace/api-zod";
import { requireAuth, type AuthRequest } from "../lib/auth";

const router: IRouter = Router();

function serializeRecord(record: typeof detectionsTable.$inferSelect) {
  return {
    id: record.id,
    userId: record.userId,
    detectionType: record.detectionType as "image" | "features",
    detectedDisease: record.detectedDisease,
    confidence: parseFloat(record.confidence),
    urgencyLevel: record.urgencyLevel,
    palmVariety: record.palmVariety,
    imageUrl: record.imageUrl,
    recommendations: record.recommendations,
    treatmentSteps: record.treatmentSteps,
    createdAt: record.createdAt,
  };
}

router.get("/history", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const records = await db
    .select()
    .from(detectionsTable)
    .where(eq(detectionsTable.userId, req.userId!))
    .orderBy(desc(detectionsTable.createdAt));

  res.json(GetHistoryResponse.parse(records.map(serializeRecord)));
});

router.get("/history/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const params = GetHistoryItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [record] = await db
    .select()
    .from(detectionsTable)
    .where(and(eq(detectionsTable.id, params.data.id), eq(detectionsTable.userId, req.userId!)))
    .limit(1);

  if (!record) {
    res.status(404).json({ error: "Record not found" });
    return;
  }

  res.json(GetHistoryItemResponse.parse(serializeRecord(record)));
});

router.get("/dashboard/stats", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const allRecords = await db
    .select()
    .from(detectionsTable)
    .where(eq(detectionsTable.userId, req.userId!))
    .orderBy(desc(detectionsTable.createdAt));

  const totalDetections = allRecords.length;
  const imageDetections = allRecords.filter(r => r.detectionType === "image").length;
  const featureDetections = allRecords.filter(r => r.detectionType === "features").length;

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const recentDetections = allRecords.filter(r => r.createdAt >= sevenDaysAgo).slice(0, 10);

  const diseaseCounts = allRecords.reduce<Record<string, number>>((acc, r) => {
    acc[r.detectedDisease] = (acc[r.detectedDisease] ?? 0) + 1;
    return acc;
  }, {});
  const diseaseBreakdown = Object.entries(diseaseCounts).map(([disease, count]) => ({ disease, count }));

  const urgencyCounts = allRecords.reduce<Record<number, number>>((acc, r) => {
    acc[r.urgencyLevel] = (acc[r.urgencyLevel] ?? 0) + 1;
    return acc;
  }, {});
  const urgencyBreakdown = Object.entries(urgencyCounts).map(([level, count]) => ({ level: parseInt(level), count }));

  res.json(GetDashboardStatsResponse.parse({
    totalDetections,
    imageDetections,
    featureDetections,
    recentDetections: recentDetections.map(serializeRecord),
    diseaseBreakdown,
    urgencyBreakdown,
  }));
});

export default router;
