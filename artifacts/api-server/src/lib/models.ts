import { logger } from "./logger";

function parseModelUrl(raw: string | undefined): string {
  if (!raw) return "";
  try {
    new URL(raw);
    return raw;
  } catch {
    logger.warn({ raw }, "Model URL env var is not a valid URL — ignoring it and using mock results");
    return "";
  }
}

const IMAGE_MODEL_URL = parseModelUrl(process.env.IMAGE_MODEL_URL);
const FEATURE_MODEL_URL = parseModelUrl(process.env.FEATURE_MODEL_URL);

export interface DetectionOutput {
  detectedDisease: string;
  confidence: number;
  urgencyLevel: number;
  recommendations: string[];
  treatmentSteps: string[];
}

export async function callImageModel(imageBuffer: Buffer, mimeType: string, palmVariety?: string): Promise<DetectionOutput> {
  if (!IMAGE_MODEL_URL) {
    logger.warn("IMAGE_MODEL_URL not set — returning mock result");
    return getMockImageResult(palmVariety);
  }
  try {
    const formData = new FormData();
    const blob = new Blob([imageBuffer.buffer.slice(imageBuffer.byteOffset, imageBuffer.byteOffset + imageBuffer.byteLength) as ArrayBuffer], { type: mimeType });
    formData.append("image", blob, "image.jpg");
    if (palmVariety) formData.append("palm_variety", palmVariety);

    const response = await fetch(IMAGE_MODEL_URL, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Model API returned ${response.status}`);
    }

    return await response.json() as DetectionOutput;
  } catch (err) {
    logger.error({ err }, "Image model API call failed");
    return getMockImageResult(palmVariety);
  }
}

export async function callFeatureModel(features: Record<string, unknown>): Promise<DetectionOutput> {
  if (!FEATURE_MODEL_URL) {
    logger.warn("FEATURE_MODEL_URL not set — returning mock result");
    return getMockFeatureResult(features);
  }
  try {
    const response = await fetch(FEATURE_MODEL_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(features),
    });

    if (!response.ok) {
      throw new Error(`Feature model API returned ${response.status}`);
    }

    return await response.json() as DetectionOutput;
  } catch (err) {
    logger.error({ err }, "Feature model API call failed");
    return getMockFeatureResult(features);
  }
}

function getMockImageResult(palmVariety?: string): DetectionOutput {
  const diseases = [
    {
      detectedDisease: "Bayoud Disease",
      confidence: 0.87,
      urgencyLevel: 4,
      recommendations: [
        "Immediately isolate the affected palm",
        "Notify local agricultural authority",
        "Remove and burn infected plant material",
        "Apply fungicide treatment to surrounding palms",
      ],
      treatmentSteps: [
        "Carefully dig around the base to expose roots",
        "Remove all infected roots and fronds",
        "Apply Bordeaux mixture or copper-based fungicide",
        "Monitor surrounding palms weekly for 3 months",
      ],
    },
    {
      detectedDisease: "Black Scorch",
      confidence: 0.79,
      urgencyLevel: 3,
      recommendations: [
        "Prune affected fronds and buds",
        "Apply fungicide treatment",
        "Improve irrigation drainage",
        "Increase potassium fertilization",
      ],
      treatmentSteps: [
        "Remove all visibly infected fronds",
        "Disinfect pruning tools between cuts with 10% bleach solution",
        "Apply systemic fungicide (tebuconazole) to crown",
        "Reduce overhead irrigation to minimize moisture",
      ],
    },
    {
      detectedDisease: "Healthy Palm",
      confidence: 0.94,
      urgencyLevel: 1,
      recommendations: [
        "Continue current care routine",
        "Maintain regular fertilization schedule",
        "Monitor for early signs of stress",
      ],
      treatmentSteps: [
        "No treatment needed",
        "Schedule next inspection in 3 months",
      ],
    },
  ];
  const idx = palmVariety === "barhy" ? 1 : palmVariety === "magdool" ? 2 : 0;
  return diseases[idx % diseases.length];
}

function getMockFeatureResult(features: Record<string, unknown>): DetectionOutput {
  const urgency = typeof features.urgencyLevel === "number" ? features.urgencyLevel : 2;
  const frondRatio = typeof features.frondHealthRatio === "number" ? features.frondHealthRatio : 0.8;

  if (frondRatio < 0.5) {
    return {
      detectedDisease: "Fusarium Wilt (Bayoud)",
      confidence: 0.83,
      urgencyLevel: Math.max(urgency, 4),
      recommendations: [
        "Isolate palm immediately from nearby trees",
        "Consult a certified agricultural specialist",
        "Apply systemic fungicide treatment",
        "Improve soil drainage",
      ],
      treatmentSteps: [
        "Cut all wilted fronds and burn them",
        "Drench root zone with Trichoderma-based biocontrol",
        "Apply phosphate fertilizer to boost immunity",
        "Re-evaluate after 6 weeks",
      ],
    };
  }

  return {
    detectedDisease: "Minor Nutrient Deficiency",
    confidence: 0.71,
    urgencyLevel: Math.min(urgency, 2),
    recommendations: [
      "Conduct soil nutrient test",
      "Adjust fertilization program",
      "Check irrigation pH levels",
    ],
    treatmentSteps: [
      "Apply balanced NPK fertilizer",
      "Adjust irrigation schedule to improve uptake",
      "Add iron chelate if yellowing persists",
    ],
  };
}
