import { pgTable, text, serial, integer, numeric, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const detectionsTable = pgTable("detections", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  detectionType: text("detection_type").notNull(),
  detectedDisease: text("detected_disease").notNull(),
  confidence: numeric("confidence", { precision: 5, scale: 2 }).notNull(),
  urgencyLevel: integer("urgency_level").notNull(),
  palmVariety: text("palm_variety"),
  imageUrl: text("image_url"),
  recommendations: jsonb("recommendations").notNull().$type<string[]>(),
  treatmentSteps: jsonb("treatment_steps").notNull().$type<string[]>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertDetectionSchema = createInsertSchema(detectionsTable).omit({ id: true, createdAt: true });
export type InsertDetection = z.infer<typeof insertDetectionSchema>;
export type Detection = typeof detectionsTable.$inferSelect;
