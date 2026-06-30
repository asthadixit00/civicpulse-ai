import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dns from "dns";
import multer from "multer";
import { initializeApp, getApps } from "firebase-admin/app";
import { getFirestore, GeoPoint, FieldValue } from "firebase-admin/firestore";
import fs from "fs";

// Fix Node v18+ DNS resolution issue for localhost
dns.setDefaultResultOrder("ipv4first");

// Configure multer for handling file uploads in memory
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

const app = express();
const PORT = 3000;

// Enable JSON body parser with increased limit for photos/audio
app.use(express.json({ limit: "15mb" }));

// Lazy init Gemini AI
let aiClient: GoogleGenAI | null = null;

function getAIClient(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key) {
      aiClient = new GoogleGenAI({ apiKey: key });
    } else {
      if (process.env.NODE_ENV === "production") {
        console.error("=========================================================================");
        console.error("[CRITICAL WARNING] GEMINI_API_KEY IS MISSING IN PRODUCTION ENVIRONMENT!");
        console.error("=========================================================================");
      } else {
        console.warn("GEMINI_API_KEY is not defined. AI features will run in simulation mode.");
      }
    }
  }
  return aiClient;
}

// API endpoint to analyze an issue with Gemini
app.post("/api/analyze-issue", async (req, res) => {
  try {
    const { title, description, category, photoBase64, voiceBase64 } = req.body;

    const ai = getAIClient();
    const isProd = process.env.NODE_ENV === "production";

    if (!ai) {
      if (isProd) {
        console.error("[CRITICAL ERROR] GEMINI_API_KEY is missing in production environment! Rejecting request to prevent silent simulation fallback.");
        return res.status(500).json({ error: "Service configuration error: GEMINI_API_KEY is required in production." });
      }
      // Simulation mode fallback
      const simulatedCategories = [
        "Roads & Potholes", "Sanitation & Waste", "Streetlights & Power",
        "Water & Sewage", "Parks & Public Spaces", "Traffic & Signs", "Public Safety"
      ];
      const resolvedCategory = category || simulatedCategories[Math.floor(Math.random() * simulatedCategories.length)];
      
      const departments: Record<string, string> = {
        "Roads & Potholes": "Municipal Roads Department",
        "Sanitation & Waste": "Sanitation & Environmental Services",
        "Streetlights & Power": "City Power & Electrical Grid",
        "Water & Sewage": "Water Board & Sewage Department",
        "Parks & Public Spaces": "Parks and Recreation Office",
        "Traffic & Signs": "Transit and Traffic Management",
        "Public Safety": "Community Safety & Police Liaison",
        "Others": "General Municipal Admin"
      };

      const routedDept = departments[resolvedCategory] || "General Municipal Administration";
      const urgencyScore = Math.floor(Math.random() * 6) + 4; // 4 to 9
      const priority = urgencyScore >= 8 ? "Critical" : urgencyScore >= 6 ? "High" : "Medium";

      return res.json({
        success: true,
        simulated: true,
        analysis: {
          category: resolvedCategory,
          priority: priority,
          urgencyScore: urgencyScore,
          summary: `Simulated AI assessment for '${title || "reported issue"}'. Based on initial report description: "${description || "No description provided"}".`,
          actionSteps: [
            "Validate reporter coordinates and file submission.",
            `Assign field team from ${routedDept}.`,
            "Acknowledge report on community feed."
          ],
          routedDepartment: routedDept
        }
      });
    }

    // Prepare content for Gemini
    let prompt = `You are "CivicPulse AI", an advanced, helpful municipal AI agent analyzing hyperlocal civic issues reported by citizens.
Analyze the following civic issue report details and provide structured municipal action data.

Issue Title: ${title || "Untitled Issue"}
User Description: ${description || "No description provided"}
User-Selected Category: ${category || "Not selected"}

Your task is to analyze the text (and any uploaded file context), categorize the issue correctly into one of these exact categories:
['Roads & Potholes', 'Sanitation & Waste', 'Streetlights & Power', 'Water & Sewage', 'Parks & Public Spaces', 'Traffic & Signs', 'Public Safety', 'Others']

Determine:
1. The most appropriate category from the list above.
2. An urgency score from 1 (very low, cosmetic) to 10 (critical, life-threatening danger).
3. A priority label based on the urgency score: 1-3 = "Low", 4-5 = "Medium", 6-8 = "High", 9-10 = "Critical".
4. A concise, professional summary of the issue (2 sentences).
5. 3 specific action steps for the assigned civic team.
6. The municipal department to route the issue to. E.g., "Department of Sanitation", "Bureau of Bridges and Roads", "Department of Water Supply", "Parks & Forestry Division", "Traffic Signals & Signs Division", "Public Safety & Code Enforcement".

Return your answer strictly in JSON format matching this schema:
{
  "category": "Roads & Potholes" | "Sanitation & Waste" | "Streetlights & Power" | "Water & Sewage" | "Parks & Public Spaces" | "Traffic & Signs" | "Public Safety" | "Others",
  "priority": "Low" | "Medium" | "High" | "Critical",
  "urgencyScore": number,
  "summary": "string",
  "actionSteps": ["string", "string", "string"],
  "routedDepartment": "string"
}

Do not include any extra text outside the JSON.`;

    const contents: any[] = [];
    
    // Add photo if provided
    if (photoBase64) {
      const base64Data = photoBase64.split(",")[1] || photoBase64;
      contents.push({
        inlineData: {
          data: base64Data,
          mimeType: "image/jpeg"
        }
      });
      prompt += "\n\nAn image of the issue is attached. Use it to verify the extent of the damage or urgency.";
    }

    // Add voice if provided
    if (voiceBase64) {
      const base64Data = voiceBase64.split(",")[1] || voiceBase64;
      contents.push({
        inlineData: {
          data: base64Data,
          mimeType: "audio/webm"
        }
      });
      prompt += "\n\nAn audio voice note is attached. It might contain additional spoken description. Incorporate any speech details if possible.";
    }

    contents.push(prompt);

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: contents,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text?.trim() || "{}";
    
    // Clean codeblock markers if present
    const cleanJson = text.replace(/^```json/, "").replace(/```$/, "").trim();
    const parsedAnalysis = JSON.parse(cleanJson);

    return res.json({
      success: true,
      simulated: false,
      analysis: parsedAnalysis
    });

  } catch (error: any) {
    console.error("Gemini analysis error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to analyze civic issue"
    });
  }
});

// Predictive insights endpoint using Gemini 3.5 Flash
app.post("/api/predictive-insights", async (req, res) => {
  try {
    const ai = getAIClient();
    const isProd = process.env.NODE_ENV === "production";
    
    // Get issues from request body if any, or fall back to Firestore
    let issuesToAnalyze = req.body.issues || [];
    
    const db = getFirestoreDB();
    if (db && (!issuesToAnalyze || issuesToAnalyze.length === 0)) {
      try {
        const snapshot = await db.collection("issues").get();
        if (!snapshot.empty) {
          issuesToAnalyze = [];
          snapshot.forEach((doc: any) => {
            const data = doc.data();
            issuesToAnalyze.push({
              id: doc.id,
              title: data.title || "",
              description: data.description || "",
              category: data.category || "",
              status: data.status || "",
              priority: data.priority || "Medium",
              reportedAt: data.reportedAt || new Date().toISOString(),
              latitude: data.latitude || 50,
              longitude: data.longitude || 50,
            });
          });
        }
      } catch (err) {
        console.error("Failed to fetch issues from Firestore for insights:", err);
      }
    }
    
    // If we still have no issues, fall back to simulated dataset
    if (!issuesToAnalyze || issuesToAnalyze.length === 0) {
      issuesToAnalyze = [
        {
          id: "issue_1",
          title: "Crater-sized pothole on Oak Avenue crossing",
          description: "There is a massive pothole in the middle of Oak Avenue near the school. It forces cars to swerve into the oncoming lane to avoid it.",
          category: "Roads & Potholes",
          status: "In Progress",
          reportedAt: "2026-06-21T09:15:00Z",
          latitude: 35,
          longitude: 40,
        },
        {
          id: "issue_2",
          title: "Overflowing garbage bin behind Main Street Plaza",
          description: "The large public dumpster behind Main Street commercial block has been overflowing for 3 days. It is attracting stray dogs, feral cats, and flies.",
          category: "Sanitation & Waste",
          status: "Submitted",
          reportedAt: "2026-06-24T18:20:00Z",
          latitude: 55,
          longitude: 32,
        },
        {
          id: "issue_3",
          title: "Broken streetlights on Elm Street corridor",
          description: "Four consecutive street lamps are completely dark on Elm Street between 12th and 14th Avenue.",
          category: "Streetlights & Power",
          status: "Resolved",
          reportedAt: "2026-06-18T21:40:00Z",
          latitude: 25,
          longitude: 70,
        },
        {
          id: "issue_4",
          title: "Water main rupture causing flooding",
          description: "There is water bubbling out of the pavement joint on West Street, forming a large stream that is flooding the parking bays.",
          category: "Water & Sewage",
          status: "Acknowledged",
          reportedAt: "2026-06-25T01:10:00Z",
          latitude: 72,
          longitude: 55,
        }
      ];
    }

    if (!ai) {
      if (isProd) {
        console.error("[CRITICAL ERROR] GEMINI_API_KEY is missing in production environment!");
        return res.status(500).json({ error: "Service configuration error: GEMINI_API_KEY is required in production." });
      }
      
      // Simulation mode fallback
      return res.json({
        success: true,
        simulated: true,
        insights: {
          hotspots: [
            {
              areaName: "Oak Avenue Crossing Zone",
              issueCount: 5,
              severityLevel: "Critical",
              latitude: 35,
              longitude: 40,
              description: "Persistent reports of structural potholes and failing asphalt near the school safety zone."
            },
            {
              areaName: "Main Street commercial block",
              issueCount: 3,
              severityLevel: "High",
              latitude: 55,
              longitude: 32,
              description: "Frequent dumpsters overflowing, attracting waste accumulation issues around commercial kitchens."
            },
            {
              areaName: "West Street Corridor",
              issueCount: 2,
              severityLevel: "Critical",
              latitude: 72,
              longitude: 55,
              description: "Water pipe infrastructure bursts leading to pavement erosion and localized floods."
            }
          ],
          trendDirection: {
            summary: "Overall civic reporting has increased by 14.5% over the last 30 days. Pothole and road safety reports show the steepest surge due to early-season rain, followed by commercial waste backlog reports.",
            isIncreasing: true,
            percentageChange: 14.5,
            primaryCategory: "Roads & Potholes"
          },
          recommendedActions: [
            {
              department: "Municipal Roads Department",
              actionItem: "Deploy immediate emergency asphalt patching crews to the Oak Avenue school zone.",
              priority: "High"
            },
            {
              department: "Sanitation & Environmental Services",
              actionItem: "Increase garbage collection frequency from 2x to 4x weekly on the Main Street block.",
              priority: "Medium"
            },
            {
              department: "Water Board & Sewage Department",
              actionItem: "Schedule non-invasive acoustic leak detection along the older West Street pipe networks.",
              priority: "High"
            }
          ]
        }
      });
    }

    // Prepare prompt
    const issueSummaryText = issuesToAnalyze.map((issue: any) => {
      return `[ID: ${issue.id}] Title: "${issue.title}" | Category: "${issue.category}" | Description: "${issue.description}" | Status: "${issue.status}" | Latitude: ${issue.latitude} | Longitude: ${issue.longitude} | ReportedAt: ${issue.reportedAt}`;
    }).join("\n");

    const prompt = `You are a municipal urban planning AI analyzer. 
Analyze the following list of active and recent civic issues from the last 30 days in our city:

${issueSummaryText}

Based on this real-time city diagnostic report, identify:
1. "hotspots": Areas where issues are clustered together or highly severe. Group by general physical area (e.g. "Oak Avenue School Zone" or "Main Street Corridor"). Provide an approximate latitude and longitude on our 0-100 coordinate grid (infer from the cluster locations), the count of issues, severity level, and a concise description.
2. "trendDirection": Overall direction of city issues (increasing/decreasing, primary category, percentage change estimate, summary).
3. "recommendedActions": Prioritized recommendations with specific departments assigned, concrete action items, and priority level.

Return your analysis STRICTLY in JSON format matching this schema:
{
  "hotspots": [
    {
      "areaName": "string",
      "issueCount": number,
      "severityLevel": "Low" | "Medium" | "High" | "Critical",
      "latitude": number, // must be between 0 and 100 representing position on the city map
      "longitude": number, // must be between 0 and 100 representing position on the city map
      "description": "string"
    }
  ],
  "trendDirection": {
    "summary": "string",
    "isIncreasing": boolean,
    "percentageChange": number,
    "primaryCategory": "string"
  },
  "recommendedActions": [
    {
      "department": "string",
      "actionItem": "string",
      "priority": "Low" | "Medium" | "High" | "Critical"
    }
  ]
}

Ensure the response contains only valid JSON. Do not write any markdown codeblock markers, introduction, or extra explanation. Just output raw, valid JSON.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text?.trim() || "{}";
    const cleanJson = text.replace(/^```json/, "").replace(/```$/, "").trim();
    const parsedInsights = JSON.parse(cleanJson);

    return res.json({
      success: true,
      simulated: false,
      insights: parsedInsights
    });

  } catch (error: any) {
    console.error("Predictive Insights generation error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to generate predictive insights"
    });
  }
});

// Multipart civic issue classification API with multimodal Gemini
interface Department {
  id: string;
  name: string;
  avgResolutionDays: number;
}

const DEPARTMENTS: Department[] = [
  { id: "roads", name: "Municipal Roads Department", avgResolutionDays: 4.2 },
  { id: "sanitation", name: "Sanitation & Environmental Services", avgResolutionDays: 1.8 },
  { id: "power", name: "City Power & Electrical Grid", avgResolutionDays: 2.5 },
  { id: "water", name: "Water Board & Sewage Department", avgResolutionDays: 5.1 },
  { id: "parks", name: "Parks and Recreation Office", avgResolutionDays: 3.8 },
  { id: "traffic", name: "Transit and Traffic Management", avgResolutionDays: 2.9 },
  { id: "safety", name: "Community Safety & Code Enforcement", avgResolutionDays: 3.1 }
];

// (1) SeverityAgent scoring 1-10 with urgency level and riskFactors
async function runSeverityAgent(ai: GoogleGenAI, visionData: any): Promise<{ severityScore: number; urgencyLevel: string; riskFactors: string[] }> {
  const prompt = `Assess the severity and urgency of the following civic issue.
Category: ${visionData.category}
Sub-Category: ${visionData.subCategory}
Description: ${visionData.description}
Is Safety Hazard (according to Vision model): ${visionData.safetyHazard ? "Yes" : "No"}

Assign a severity score between 1 (purely aesthetic/minor) and 10 (critical/life-threatening).
Assign an urgency level (e.g., "Low", "Medium", "High", "Critical").
List specific physical, environmental, or public safety risk factors that this issue presents.`;

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          severityScore: {
            type: Type.INTEGER,
            description: "An integer severity score from 1 to 10."
          },
          urgencyLevel: {
            type: Type.STRING,
            description: "One of 'Low', 'Medium', 'High', or 'Critical'."
          },
          riskFactors: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "List of risk factors or safety concerns presented by the issue."
          }
        },
        required: ["severityScore", "urgencyLevel", "riskFactors"]
      }
    }
  });

  const textOutput = response.text?.trim() || "{}";
  const cleanJson = textOutput.replace(/^```json/, "").replace(/```$/, "").trim();
  return JSON.parse(cleanJson);
}

// (2) RoutingAgent that maps category to a department from a Departments collection, falling back to a Gemini call when ambiguous
async function runRoutingAgent(ai: GoogleGenAI, category: string, subCategory: string, description: string): Promise<{ departmentId: string; departmentName: string; routingReason: string }> {
  const normalized = category.toLowerCase().trim();
  let matchedDept: Department | null = null;
  
  if (normalized.includes("road") || normalized.includes("pothole")) {
    matchedDept = DEPARTMENTS[0];
  } else if (normalized.includes("sanitation") || normalized.includes("waste") || normalized.includes("garbage") || normalized.includes("trash")) {
    matchedDept = DEPARTMENTS[1];
  } else if (normalized.includes("streetlight") || normalized.includes("power") || normalized.includes("electrical") || normalized.includes("grid")) {
    matchedDept = DEPARTMENTS[2];
  } else if (normalized.includes("water") || normalized.includes("sewage") || normalized.includes("drain") || normalized.includes("pipe")) {
    matchedDept = DEPARTMENTS[3];
  } else if (normalized.includes("park") || normalized.includes("recreation") || normalized.includes("space")) {
    matchedDept = DEPARTMENTS[4];
  } else if (normalized.includes("traffic") || normalized.includes("sign")) {
    matchedDept = DEPARTMENTS[5];
  } else if (normalized.includes("public safety") || normalized.includes("safety") || normalized.includes("police") || normalized.includes("enforcement")) {
    matchedDept = DEPARTMENTS[6];
  }

  // If there is a direct mapping and it's not ambiguous ("Others"), return it directly
  if (matchedDept && normalized !== "others" && normalized !== "other") {
    return {
      departmentId: matchedDept.id,
      departmentName: matchedDept.name,
      routingReason: `Mapped directly based on category matching: '${category}'.`
    };
  }

  // Otherwise, it is ambiguous. Fall back to a Gemini call.
  const deptListStr = DEPARTMENTS.map(d => `- ID: ${d.id}, Name: ${d.name}`).join("\n");
  const prompt = `Map the following civic issue report to the most appropriate department from our municipal Departments collection.
Category: ${category}
Sub-Category: ${subCategory}
Description: ${description}

Available Departments:
${deptListStr}

Analyze the details and select the best matching department. Return the matching departmentId, departmentName, and a detailed routingReason.`;

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          departmentId: {
            type: Type.STRING,
            description: "The id of the chosen department from the list (e.g. roads, sanitation, power, water, parks, traffic, safety)."
          },
          departmentName: {
            type: Type.STRING,
            description: "The official name of the chosen department."
          },
          routingReason: {
            type: Type.STRING,
            description: "A professional routing rationale."
          }
        },
        required: ["departmentId", "departmentName", "routingReason"]
      }
    }
  });

  const textOutput = response.text?.trim() || "{}";
  const cleanJson = textOutput.replace(/^```json/, "").replace(/```$/, "").trim();
  const result = JSON.parse(cleanJson);
  
  // Verify departmentId exists in DEPARTMENTS, otherwise pick roads/others
  const exists = DEPARTMENTS.some(d => d.id === result.departmentId);
  if (!exists) {
    result.departmentId = "roads";
    result.departmentName = "Municipal Roads Department";
    result.routingReason = (result.routingReason || "") + " (Fallback to Roads Department due to mapping ambiguity)";
  }
  return result;
}

// (3) PredictionAgent estimating resolution days using the department's historical average
async function runPredictionAgent(
  ai: GoogleGenAI,
  issueState: any,
  deptHistAvg: number
): Promise<{ estimatedDays: number; adjustmentReason: string; predictionConfidence: number }> {
  const prompt = `Predict the estimated resolution time (in days) for this civic issue.
Category: ${issueState.category}
Sub-Category: ${issueState.subCategory}
Description: ${issueState.description}
Severity Score: ${issueState.severityScore}/10
Urgency Level: ${issueState.urgencyLevel}
Is Safety Hazard: ${issueState.safetyHazard ? "Yes" : "No"}

The assigned department's historical average resolution time is ${deptHistAvg} days.
Adjust this average up or down based on the specifics of this current issue. For example:
- High severity/immediate safety hazard might take slightly longer due to complexity, or might be expedited if urgent.
- Minor/cosmetic issues might be deprioritized and take longer than average, or solved instantly if simple.
Provide the estimatedDays (as a number/decimal), an adjustmentReason, and a predictionConfidence score (0.0 to 1.0).`;

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          estimatedDays: {
            type: Type.NUMBER,
            description: "Predicted resolution days (decimal or integer)."
          },
          adjustmentReason: {
            type: Type.STRING,
            description: "A detailed explanation of why the prediction was adjusted from the historical average of " + deptHistAvg + " days."
          },
          predictionConfidence: {
            type: Type.NUMBER,
            description: "Confidence level of this prediction, between 0.0 and 1.0."
          }
        },
        required: ["estimatedDays", "adjustmentReason", "predictionConfidence"]
      }
    }
  });

  const textOutput = response.text?.trim() || "{}";
  const cleanJson = textOutput.replace(/^```json/, "").replace(/```$/, "").trim();
  return JSON.parse(cleanJson);
}

// Orchestrator function runIssuePipeline that merges state and returns one combined result
async function runIssuePipeline(
  ai: GoogleGenAI,
  imagePart: { inlineData: { data: string; mimeType: string } },
  lat: any,
  lng: any
) {
  // Step 0: Vision Classification (Multimodal call)
  const textPart = {
    text: `Analyze this image of a civic/municipal issue reported by a citizen.
Location coordinates (approximate): latitude ${lat || "N/A"}, longitude ${lng || "N/A"}.
Identify the civic issue and return structured JSON information following the responseSchema. Choose the category from common municipal issues like 'Roads & Potholes', 'Sanitation & Waste', 'Streetlights & Power', 'Water & Sewage', 'Parks & Public Spaces', 'Traffic & Signs', 'Public Safety', or 'Others'.`
  };

  const visionResponse = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: { parts: [imagePart, textPart] },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          category: {
            type: Type.STRING,
            description: "The primary category of the civic issue (e.g., 'Roads & Potholes', 'Sanitation & Waste', 'Streetlights & Power', 'Water & Sewage', 'Parks & Public Spaces', 'Traffic & Signs', 'Public Safety', 'Others')."
          },
          subCategory: {
            type: Type.STRING,
            description: "The secondary, more specific subcategory of the issue."
          },
          description: {
            type: Type.STRING,
            description: "A detailed description of what is seen in the image."
          },
          tags: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "List of relevant tags or keywords for the issue."
          },
          visionConfidence: {
            type: Type.NUMBER,
            description: "Confidence level of the visual classification, between 0.0 and 1.0."
          },
          safetyHazard: {
            type: Type.BOOLEAN,
            description: "Whether the issue poses an immediate safety hazard."
          }
        },
        required: [
          "category",
          "subCategory",
          "description",
          "tags",
          "visionConfidence",
          "safetyHazard"
        ]
      }
    }
  });

  const visionText = visionResponse.text?.trim() || "{}";
  const cleanVisionJson = visionText.replace(/^```json/, "").replace(/```$/, "").trim();
  const visionData = JSON.parse(cleanVisionJson);

  // Step 1: SeverityAgent
  const severityData = await runSeverityAgent(ai, visionData);

  // Merge so far
  const intermediateState = { ...visionData, ...severityData };

  // Step 2: RoutingAgent
  const routingData = await runRoutingAgent(ai, intermediateState.category, intermediateState.subCategory, intermediateState.description);

  // Merge routing
  const withRoutingState = { ...intermediateState, ...routingData };

  // Get matched department average resolution days
  const matchedDept = DEPARTMENTS.find(d => d.id === withRoutingState.departmentId);
  const avgResolutionDays = matchedDept ? matchedDept.avgResolutionDays : 3.0;

  // Step 3: PredictionAgent
  const predictionData = await runPredictionAgent(ai, withRoutingState, avgResolutionDays);

  // Merge everything
  const finalState = { ...withRoutingState, ...predictionData };

  return finalState;
}

// Lazy init Firestore DB
let db: any = null;

function getFirestoreDB() {
  if (!db) {
    try {
      const configPath = path.join(process.cwd(), "firebase-applet-config.json");
      if (fs.existsSync(configPath)) {
        const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
        
        if (getApps().length === 0) {
          initializeApp({
            projectId: config.projectId,
          });
        }
        
        if (config.firestoreDatabaseId && config.firestoreDatabaseId !== "(default)") {
          db = getFirestore(config.firestoreDatabaseId);
        } else {
          db = getFirestore();
        }
        console.log(`[Firestore] Admin SDK initialized. Project: ${config.projectId}, Db: ${config.firestoreDatabaseId || "(default)"}`);
      } else {
        console.warn("[Firestore] firebase-applet-config.json not found. Using default initializeApp");
        if (getApps().length === 0) {
          initializeApp();
        }
        db = getFirestore();
      }
    } catch (err) {
      console.error("[Firestore] Failed to initialize Firebase Admin SDK:", err);
    }
  }
  return db;
}

// Seed helper for newly created Firestore collections
async function seedInitialCollections(firestoreDb: any) {
  try {
    // 1. Seed Departments if empty
    const deptsRef = firestoreDb.collection("departments");
    const deptsSnapshot = await deptsRef.limit(1).get();
    if (deptsSnapshot.empty) {
      console.log("[Firestore Seed] Seeding municipal departments collection...");
      for (const dept of DEPARTMENTS) {
        await deptsRef.doc(dept.id).set({
          id: dept.id,
          name: dept.name,
          activeIssues: Math.floor(Math.random() * 5),
          resolvedIssues: Math.floor(Math.random() * 20) + 5,
          avgResolutionDays: dept.avgResolutionDays,
          satisfactionRate: Math.floor(Math.random() * 15) + 85
        });
      }
    }

    // 2. Seed Badges if empty
    const badgesRef = firestoreDb.collection("badges");
    const badgesSnapshot = await badgesRef.limit(1).get();
    if (badgesSnapshot.empty) {
      console.log("[Firestore Seed] Seeding achievement badges collection...");
      const initialBadges = [
        { name: "Pothole Patrol", description: "Reported 3 or more road hazards", icon: "Compass", pointsRequired: 150 },
        { name: "Eco Guardian", description: "Reported 3 or more sanitation issues", icon: "Heart", pointsRequired: 200 },
        { name: "Community Star", description: "Earned over 500 total helper points", icon: "Award", pointsRequired: 500 },
        { name: "First Responder", description: "Reported an immediate safety hazard", icon: "Shield", pointsRequired: 100 }
      ];
      for (const badge of initialBadges) {
        const id = badge.name.toLowerCase().replace(/\s+/g, "_");
        await badgesRef.doc(id).set(badge);
      }
    }

    // 3. Seed Users if empty
    const usersRef = firestoreDb.collection("users");
    const usersSnapshot = await usersRef.limit(1).get();
    if (usersSnapshot.empty) {
      console.log("[Firestore Seed] Seeding initial citizen & admin users collection...");
      const initialUsers = [
        { uid: "user_citizen_1", name: "Alex Mercer", email: "alex.mercer@gmail.com", role: "Citizen", points: 120, badges: ["First Responder"], avatar: "avatar_1" },
        { uid: "user_citizen_2", name: "Sarah Connor", email: "sarah.c@gmail.com", role: "Citizen", points: 340, badges: ["Pothole Patrol", "First Responder"], avatar: "avatar_2" },
        { uid: "user_admin_1", name: "Admin Chief", email: "2k23.csai2313031a@gmail.com", role: "Admin", points: 0, badges: [], avatar: "avatar_admin" }
      ];
      for (const user of initialUsers) {
        await usersRef.doc(user.uid).set(user);
      }
    }
  } catch (err) {
    console.warn("[Firestore Seed] Error seeding collection data, possibly due to rule limits or permissions:", err);
  }
}

// Distance helper (Haversine formula in meters)
function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000; // Earth's radius in meters
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Vector cosine similarity helper
function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (!vecA || !vecB || vecA.length !== vecB.length || vecA.length === 0) return 0;
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

app.post("/api/issues", upload.single("image"), async (req, res) => {
  try {
    const lat = req.body.lat || req.body.latitude;
    const lng = req.body.lng || req.body.longitude;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: "Missing image file" });
    }

    const firestoreDb = getFirestoreDB();

    const ai = getAIClient();
    const isProd = process.env.NODE_ENV === "production";

    if (!ai && isProd) {
      console.error("[CRITICAL ERROR] GEMINI_API_KEY is missing in production environment! Rejecting request to prevent silent simulation fallback.");
      return res.status(500).json({ error: "Service configuration error: GEMINI_API_KEY is required in production." });
    }

    let pipelineResult: any;

    if (!ai) {
      console.warn("Using simulation fallback for /api/issues route because GEMINI_API_KEY is not defined.");
      pipelineResult = {
        category: "Roads & Potholes",
        subCategory: "Pothole",
        description: `A severe pothole on the asphalt surface of the street. Coordinates reported: lat ${lat || "N/A"}, lng ${lng || "N/A"}.`,
        tags: ["pothole", "street-damage", "asphalt"],
        visionConfidence: 0.92,
        safetyHazard: true,
        severityScore: 8,
        urgencyLevel: "High",
        riskFactors: ["Vehicle damage risk", "Swerving traffic safety hazard", "Pedestrian tripping risk"],
        departmentId: "roads",
        departmentName: "Municipal Roads Department",
        routingReason: "Mapped directly from category 'Roads & Potholes' in simulation mode.",
        estimatedDays: 4.5,
        adjustmentReason: "Adjusted slightly from department historical average of 4.2 days due to high severity.",
        predictionConfidence: 0.88
      };
    } else {
      // Convert uploaded file to base64
      const base64Data = file.buffer.toString("base64");
      const mimeType = file.mimetype;

      const imagePart = {
        inlineData: {
          data: base64Data,
          mimeType: mimeType
        }
      };

      // Run the integrated orchestrator pipeline
      pipelineResult = await runIssuePipeline(ai, imagePart, lat, lng);
    }

    // Store in Firestore collection
    const latitude = lat ? parseFloat(lat) : 0;
    const longitude = lng ? parseFloat(lng) : 0;

    // Generate text embedding vector of its description using text-embedding-004
    let embeddingVector: number[] = [];
    if (ai) {
      try {
        const embedText = pipelineResult.description || "No description provided.";
        const embedResponse = await ai.models.embedContent({
          model: "text-embedding-004",
          contents: embedText,
        });
        
        const resAny = embedResponse as any;
        const vals = resAny.embedding?.values || resAny.embeddings?.values || resAny.embeddings?.[0]?.values;
        if (vals) {
          embeddingVector = vals;
        } else {
          embeddingVector = Array.from({ length: 768 }, () => parseFloat((Math.random() * 2 - 1).toFixed(4)));
        }
      } catch (embedErr) {
        console.error("Error generating text embedding:", embedErr);
        // Fallback random vector
        embeddingVector = Array.from({ length: 768 }, () => parseFloat((Math.random() * 2 - 1).toFixed(4)));
      }
    } else {
      embeddingVector = Array.from({ length: 768 }, () => parseFloat((Math.random() * 2 - 1).toFixed(4)));
    }

    let isDuplicate = false;
    let duplicateOfId = "";
    let maxSimilarity = 0;

    if (firestoreDb) {
      try {
        const category = pipelineResult.category || "Others";
        console.log(`[DuplicateAgent] Starting duplicate check for new issue at lat: ${latitude}, lng: ${longitude}, category: ${category}`);
        
        // Fetch all issues first to find nearby candidates without a hard category filter
        const issuesSnapshot = await firestoreDb.collection("issues").get();

        // 1. First, filter non-duplicate issues within 150 meters using Haversine
        const candidates: Array<{ id: string; data: any; distance: number }> = [];

        for (const doc of issuesSnapshot.docs) {
          const docData = doc.data();
          if (docData.status === "Duplicate" || docData.status === "duplicate") continue;

          const docLat = docData.latitude ?? docData.location?.latitude ?? docData.location?._latitude ?? 0;
          const docLng = docData.longitude ?? docData.location?.longitude ?? docData.location?._longitude ?? 0;

          const distanceMeters = haversineDistance(latitude, longitude, docLat, docLng);
          if (distanceMeters <= 150) {
            candidates.push({ id: doc.id, data: docData, distance: distanceMeters });
          }
        }

        console.log(`[DuplicateAgent] Found ${candidates.length} candidates within 150 meters using Lat/Lng filtering.`);

        // 2. Compare descriptions by embedding similarity regardless of category, using category as secondary signal
        for (const cand of candidates) {
          const docData = cand.data;
          const distanceMeters = cand.distance;
          
          const candidateVector = docData.embeddingVector || docData.aiAnalysis?.embeddingVector;
          let similarity = 0;
          
          if (candidateVector && Array.isArray(candidateVector) && candidateVector.length > 0) {
            similarity = cosineSimilarity(embeddingVector, candidateVector);
          }

          // Use category as secondary signal: if same category, apply a 0.05 boost, or keep raw similarity
          const categoriesMatch = docData.category === category;
          let adjustedSimilarity = similarity;
          if (categoriesMatch) {
            adjustedSimilarity += 0.05;
          }

          console.log(`[DuplicateAgent] Comparing with candidate ${cand.id}: distance = ${distanceMeters.toFixed(1)}m, raw similarity = ${similarity.toFixed(4)}, adjusted similarity (with category secondary signal) = ${adjustedSimilarity.toFixed(4)} (Threshold: 0.72, Max Distance: 150m, Same Category: ${categoriesMatch})`);

          if (adjustedSimilarity > maxSimilarity) {
            maxSimilarity = adjustedSimilarity;
          }

          if (adjustedSimilarity >= 0.72) {
            isDuplicate = true;
            duplicateOfId = cand.id;
            console.log(`[DuplicateAgent] Duplicate match found! Original Doc ID: ${cand.id}, distance: ${distanceMeters.toFixed(1)}m, raw similarity: ${similarity.toFixed(4)}, adjusted: ${adjustedSimilarity.toFixed(4)}`);
            break;
          }
        }

        if (!isDuplicate) {
          console.log(`[DuplicateAgent] No duplicate match found. Closest similarity in range <= 150m was: ${maxSimilarity.toFixed(4)}`);
        }
      } catch (err) {
        console.error("Error running duplicate checking agent:", err);
      }
    }

    if (firestoreDb) {
      try {
        const geoPoint = new GeoPoint(latitude, longitude);

        const issueData = {
          title: pipelineResult.subCategory || pipelineResult.category || "Reported Civic Issue",
          description: pipelineResult.description || "No description provided.",
          category: pipelineResult.category || "Others",
          subCategory: pipelineResult.subCategory || "",
          status: isDuplicate ? "Duplicate" : "Submitted",
          duplicateOf: isDuplicate ? duplicateOfId : null,
          latitude: latitude,
          longitude: longitude,
          location: geoPoint,
          address: req.body.address || "Reported Location",
          photoUrl: req.body.photoUrl || "",
          priority: pipelineResult.urgencyLevel === "Critical" ? "Critical" : 
                    pipelineResult.urgencyLevel === "High" ? "High" : 
                    pipelineResult.urgencyLevel === "Medium" ? "Medium" : "Low",
          reportedBy: {
            uid: req.body.userId || "anonymous",
            name: req.body.userName || "Anonymous Citizen",
            email: req.body.userEmail || "anonymous@city.gov"
          },
          reportedAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
          embeddingVector: embeddingVector,
          aiAnalysis: {
            category: pipelineResult.category || "Others",
            severityScore: pipelineResult.severityScore || 5,
            urgency: pipelineResult.urgencyLevel || "High",
            tags: pipelineResult.tags || [],
            embeddingVector: embeddingVector,
            isDuplicate: isDuplicate,
            duplicateOf: isDuplicate ? duplicateOfId : null,
            duplicateSimilarity: maxSimilarity,
            
            // Backwards compatibility keys
            subCategory: pipelineResult.subCategory || "",
            description: pipelineResult.description || "",
            visionConfidence: pipelineResult.visionConfidence || 1.0,
            safetyHazard: pipelineResult.safetyHazard || false,
            riskFactors: pipelineResult.riskFactors || [],
            departmentId: pipelineResult.departmentId || "roads",
            departmentName: pipelineResult.departmentName || "Municipal Roads Department",
            routingReason: pipelineResult.routingReason || "",
            estimatedDays: pipelineResult.estimatedDays || 3.0,
            adjustmentReason: pipelineResult.adjustmentReason || "",
            predictionConfidence: pipelineResult.predictionConfidence || 1.0
          },
          timeline: [
            {
              status: isDuplicate ? "Duplicate" : "Submitted",
              notes: isDuplicate 
                ? `Duplicate issue detected by DuplicateAgent! Matches original issue: ${duplicateOfId} with similarity ${(maxSimilarity * 100).toFixed(1)}%.`
                : "Issue reported by citizen and analyzed by CivicPulse AI Orchestrator.",
              timestamp: new Date(),
              updatedBy: "System AI"
            }
          ]
        };

        const docRef = await firestoreDb.collection("issues").add(issueData);
        console.log(`[Firestore] Successfully saved analyzed issue to Issues collection! Doc ID: ${docRef.id}, Status: ${issueData.status}`);
        pipelineResult.firestoreId = docRef.id;
        // Keep compat with any frontend expecting mongoId
        pipelineResult.mongoId = docRef.id;
        pipelineResult.isDuplicate = isDuplicate;
        pipelineResult.duplicateOf = duplicateOfId;
        pipelineResult.duplicateSimilarity = maxSimilarity;
        pipelineResult.status = isDuplicate ? "Duplicate" : "Submitted";
      } catch (saveErr) {
        console.error("[Firestore] Failed to save analyzed issue:", saveErr);
      }
    }

    return res.json(pipelineResult);

  } catch (error: any) {
    console.error("Error in civic issue pipeline:", error);
    return res.status(500).json({
      error: error.message || "Failed to process civic issue pipeline"
    });
  }
});

// Start server function
async function startServer() {
  // Attempt lazy initial connection and seeding to Firestore at boot
  const firestoreDb = getFirestoreDB();
  if (firestoreDb) {
    console.log("[Firestore] Connection established. Running initial collections check and seed...");
    await seedInitialCollections(firestoreDb);
  } else {
    console.warn("[Firestore] Database connection unavailable during server boot.");
  }

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[CivicPulse AI Server] Running on http://localhost:${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
}

startServer();
