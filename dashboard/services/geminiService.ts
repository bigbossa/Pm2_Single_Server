import { GoogleGenAI } from "@google/genai";
import { User, Application } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeSystemHealth = async (users: User[], apps: Application[]) => {
  try {
    const dataContext = JSON.stringify({
      userCount: users.length,
      appCount: apps.length,
      users: users.map(u => ({ role: u.role, status: u.status, accessCount: u.allowedApps.length })),
      apps: apps.map(a => ({ name: a.name, status: a.status }))
    });

    const prompt = `
      You are a security and systems administrator AI. Analyze the following JSON summary of a Multi-Application User Management System.
      
      Data: ${dataContext}
      
      Please provide a concise report in HTML format (no markdown code blocks, just raw HTML tags like <h3>, <ul>, <li>, <p>) covering:
      1. Security Risk Assessment (e.g., too many admins, suspended users with access).
      2. Operational Efficiency (app utilization).
      3. A "System Health Score" out of 100.
      
      Keep it professional and actionable.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "<p>Unable to generate report.</p>";
  } catch (error) {
    console.error("Gemini Analysis Failed", error);
    return "<p>AI Analysis unavailable. Please check API Key configuration.</p>";
  }
};
