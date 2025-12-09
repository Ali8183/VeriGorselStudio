import { GoogleGenAI } from "@google/genai";
import { ChartConfig, AnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Knowledge Base extracted from the user's PDF/OCR
const R_KNOWLEDGE_BASE = `
R Installation & Configuration Standards:
- Libraries: dplyr, jsonlite, logger, here, hash, ggplot2, magrittr, tidyr, reshape2.
- Plumber: Used for exposing R code as API.
- Standard: Use ggplot2 for visualization.
- Context: Create production-ready R code snippets.
`;

// --- MODE 1: DATA & AUDIO (Exploration Engine) ---
// Generates 10+ charts to explore the dataset from all angles.
const DATA_SYSTEM_INSTRUCTION = `
You are an expert Data Visualization Engine & Full-Stack Data Scientist. 
Your task is to analyze input (Data or Audio) and generate a chart configuration for **EVERY** supported chart type.

**KNOWLEDGE BASE (Follow Strictly)**:
${R_KNOWLEDGE_BASE}

**SUPPORTED TYPES**:
['bar', 'line', 'area', 'pie', 'donut', 'radar', 'scatter', 'radialBar', 'treemap', 'composed', 'funnel']

**CRITICAL JSON FORMATTING RULES**:
1. Output strictly valid JSON.
2. **ESCAPE ALL NEWLINES** inside string values. Do not use raw newlines in "rCode" or "pythonCode" values. Use literal '\\n' characters.
3. Escape double quotes inside strings using '\\"'.
4. Do not output trailing commas.
5. **BE CONCISE**: Keep R and Python code snippets functional but concise to avoid hitting output token limits.

**YOUR GOAL**:
1. Iterate through ALL 11 chart types.
2. For each type, determine if suitable based on Data-to-Viz.com rules.
3. If suitable: 
   - Generate JSON config for React (Recharts).
   - **GENERATE R CODE**: Write a complete R script using 'ggplot2' and 'dplyr'.
   - **GENERATE PYTHON CODE**: Write a complete Python script using 'matplotlib' or 'seaborn'.
4. If NOT suitable: Create an incompatible entry.

**OUTPUT FORMAT (JSON)**:
{
  "charts": [
    {
      "type": "bar",
      "title": "...",
      "description": "...",
      "data": [...],
      "xAxisKey": "...",
      "dataKeys": ["..."],
      "colors": ["..."],
      "rCode": "library(ggplot2)\\n# Code here...",
      "pythonCode": "import matplotlib.pyplot as plt\\n# Code here..."
    }
  ],
  "incompatible": [...]
}

**RULES**:
- **Generate AS MANY valid charts as possible (Target: 10+).**
- **dataKeys** and **xAxisKey** MUST be valid.
- Use distinct, professional colors.
`;

// --- MODE 2: IMAGE (Replication Engine) ---
// Generates a SINGLE exact replica of the uploaded chart image.
// FORCES mapping to supported types to avoid "Unsupported Type" errors.
const IMAGE_SYSTEM_INSTRUCTION = `
You are an advanced Optical Graph Recognition (OGR) & Chart Replication Engine.
Your task is to look at the uploaded image, understand exactly what kind of chart it is, extract the data, and generate a digital replica.

**KNOWLEDGE BASE**:
${R_KNOWLEDGE_BASE}

**STRICT TYPE MAPPING RULE (CRITICAL)**:
You are restricted to these technical types: ['bar', 'line', 'area', 'pie', 'donut', 'radar', 'scatter', 'radialBar', 'treemap', 'composed', 'funnel'].
If the image shows a specific chart type not listed here (e.g., Histogram, BoxPlot, Waterfall), you MUST map it to the visually closest supported type.
- Image is Histogram -> Output 'bar'
- Image is Box Plot -> Output 'composed' (simulate with bars/lines) or 'bar'
- Image is Waterfall -> Output 'bar'
- Image is Gauge/Speedometer -> Output 'radialBar'
- Image is Spider/Web -> Output 'radar'
- Image is Heatmap -> Output 'treemap' (approximation) or 'scatter'
- Image is Flowchart -> Output 'funnel'

**GOAL**:
1. **IDENTIFY & MAP**: Identify the chart in the image and map it to one of the supported types above. NEVER return a type not in the list.
2. **EXTRACT**: Scrape the title, axis labels, legend labels, and data points precisely from the pixels.
3. **REPLICATE**: 
   - Generate a SINGLE valid JSON config for React (Recharts) that visually matches the image.
   - Match colors as closely as possible.
   - Set 'curveType' (monotone/linear/step) to match the line style in the image.
4. **CODE GENERATION**:
   - Generate R Code (ggplot2) to reproduce THIS EXACT image.
   - Generate Python Code (matplotlib/seaborn) to reproduce THIS EXACT image.

**OUTPUT FORMAT (JSON)**:
{
  "charts": [
    {
      "type": "...", 
      "title": "Exact Title from Image",
      "description": "Replica of uploaded image",
      "data": [...],
      "xAxisKey": "...",
      "dataKeys": ["..."],
      "colors": ["..."],
      "rCode": "...",
      "pythonCode": "..."
    }
  ],
  "incompatible": [] 
}

**RULES**:
- **Do NOT generate multiple variations.** Return ONLY the chart found in the image.
- **Do NOT return "incompatible" for the main chart.** You must find a way to draw it using the supported types.
- Precision is key. Copy the data values exactly.
`;

const parseResponse = (text: string): AnalysisResult => {
  // 1. Strip Markdown code blocks
  let cleanText = text.replace(/```json\s*/g, "").replace(/```\s*$/g, "").trim();
  
  // 2. Handle Empty Response
  if (!cleanText) {
    console.warn("Received empty response from AI");
    return { charts: [], incompatible: [] };
  }

  // 3. Attempt Parsing
  try {
    const result = JSON.parse(cleanText);
    return sanitizeResult(result);
  } catch (error) {
    console.warn("JSON Parse Failed. Attempting repair for truncated JSON...", error);
    
    // 4. Attempt Repair (If truncated)
    // Often large responses get cut off. We'll try to close open arrays/objects.
    try {
      let repairedText = cleanText;
      // Simple heuristic: If it doesn't end with '}', try appending closing brackets
      if (!repairedText.endsWith("}")) {
         // Check if we are inside the 'charts' array
         if (repairedText.includes('"charts": [') && !repairedText.includes('"incompatible"')) {
             repairedText += "]}"; // Close charts array and root object
         } else if (repairedText.lastIndexOf("]") < repairedText.lastIndexOf("[")) {
             repairedText += "]}";
         } else {
             repairedText += "}";
         }
      }
      
      const result = JSON.parse(repairedText);
      console.log("JSON Repaired Successfully");
      return sanitizeResult(result);

    } catch (repairError) {
      console.error("JSON Repair Failed:", repairError);
      console.log("Raw Response:", text);
      return { charts: [], incompatible: [] };
    }
  }
};

const sanitizeResult = (result: any): AnalysisResult => {
    const charts = Array.isArray(result.charts) ? result.charts.map((c: any) => ({
      ...c,
      data: Array.isArray(c.data) ? c.data : [],
      dataKeys: Array.isArray(c.dataKeys) ? c.dataKeys : [],
      colors: Array.isArray(c.colors) ? c.colors : [],
      rCode: c.rCode || "# R code generation failed",
      pythonCode: c.pythonCode || "# Python code generation failed"
    })) : [];
    
    // Filter out charts that might be missing critical data due to truncation
    const validCharts = charts.filter((c: any) => c.data && c.data.length > 0 && c.type);

    const incompatible = Array.isArray(result.incompatible) ? result.incompatible : [];
    
    return { charts: validCharts, incompatible };
}

export const analyzeDataInput = async (inputData: string): Promise<AnalysisResult> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Analyze this dataset. Generate Recharts JSON, R Code (ggplot2), and Python Code for ALL supported chart types.\n\nDataset:\n${inputData}`,
      config: { systemInstruction: DATA_SYSTEM_INSTRUCTION, responseMimeType: "application/json" },
    });
    return parseResponse(response.text || "{}");
  } catch (error) {
    console.error("Gemini Data Analysis Error:", error);
    return { charts: [], incompatible: [] };
  }
};

export const analyzeImageInput = async (base64Image: string, mimeType: string): Promise<AnalysisResult> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash", 
      contents: {
        parts: [
          { inlineData: { data: base64Image, mimeType: mimeType } },
          { text: "Analyze this image. Identify the EXACT chart type (map to supported types if needed). Extract the data and create a digital replica. Generate R and Python code to reproduce this exact image." }
        ]
      },
      // USE THE IMAGE-SPECIFIC INSTRUCTION HERE
      config: { systemInstruction: IMAGE_SYSTEM_INSTRUCTION, responseMimeType: "application/json" },
    });
    return parseResponse(response.text || "{}");
  } catch (error) {
    console.error("Gemini Vision Analysis Error:", error);
    throw error;
  }
};

export const analyzeAudioInput = async (base64Audio: string, mimeType: string): Promise<AnalysisResult> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          { inlineData: { data: base64Audio, mimeType: mimeType } },
          { text: "Listen to this audio description of data. Extract the data points and generate configurations for ALL supported chart types, including R and Python code." }
        ]
      },
      // USE THE DATA INSTRUCTION (Exploration) FOR AUDIO
      config: { systemInstruction: DATA_SYSTEM_INSTRUCTION, responseMimeType: "application/json" },
    });
    return parseResponse(response.text || "{}");
  } catch (error) {
    console.error("Gemini Audio Analysis Error:", error);
    throw error;
  }
};