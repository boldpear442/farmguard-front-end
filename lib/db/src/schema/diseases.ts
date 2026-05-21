import { pgTable, text, serial, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const diseasesTable = pgTable("diseases", {
  id: serial("id").primaryKey(),
  nameEn: text("name_en").notNull(),
  nameAr: text("name_ar").notNull(),
  descriptionEn: text("description_en").notNull(),
  descriptionAr: text("description_ar").notNull(),
  symptomsEn: jsonb("symptoms_en").notNull().$type<string[]>(),
  symptomsAr: jsonb("symptoms_ar").notNull().$type<string[]>(),
  treatmentEn: jsonb("treatment_en").notNull().$type<string[]>(),
  treatmentAr: jsonb("treatment_ar").notNull().$type<string[]>(),
  preventionEn: jsonb("prevention_en").notNull().$type<string[]>(),
  preventionAr: jsonb("prevention_ar").notNull().$type<string[]>(),
  affectedVarieties: jsonb("affected_varieties").notNull().$type<string[]>(),
  severity: text("severity").notNull(),
  imageUrl: text("image_url"),
});

export const insertDiseaseSchema = createInsertSchema(diseasesTable).omit({ id: true });
export type InsertDisease = z.infer<typeof insertDiseaseSchema>;
export type Disease = typeof diseasesTable.$inferSelect;
