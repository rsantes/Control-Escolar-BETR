import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI {
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "15mb" }));

  // API Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // AI Schedule Audit and Optimization suggestions
  app.post("/api/ai/audit", async (req, res) => {
    try {
      const { teachers, groups, assignments, scheduleData, prompt } = req.body;
      
      const systemInstruction = `Eres un experto planificador y pedagogo escolar especializado en Bachilleratos Tecnológicos y Militares de México (SEP/DGETI/Bachillerato Militarizado). 
Tu tarea es analizar horarios escolares, detectar problemas pedagógicos (horas muertas de docentes, materias pesadas consecutivas, distribución de materias físicas/militares vs teóricas), y proponer mejoras concretas.
Responde siempre en español, con tono profesional, constructivo y ordenado.`;

      const userMessage = `Por favor analiza la siguiente configuración de horarios para el Bachillerato Militarizado:
- Total Docentes: ${teachers?.length || 0}
- Total Grupos: ${groups?.length || 0}
- Cargas asignadas: ${assignments?.length || 0}
- Solicitud o enfoque especial: ${prompt || "Auditoría general de balance pedagógico y confort docente"}

Horario actual resumido / estadísticas:
${JSON.stringify(scheduleData || {}, null, 2)}

Proporciona:
1. Resumen Ejecutivo de Calidad del Horario (Puntaje del 1 al 100).
2. Fortalezas identificadas.
3. Posibles fricciones o puntos de mejora (ej. docentes con horas muertas, materias concentradas en un solo día, balance de materias militares).
4. 3 a 5 Recomendaciones pedagógicas específicas para la dirección académica.`;

      const ai = getAI();
      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: userMessage,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      res.json({
        success: true,
        analysis: response.text,
      });
    } catch (error: any) {
      console.error("AI Audit error:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Error al procesar auditoría con IA",
      });
    }
  });

  // AI Schedule Assistant / Natural Language Tweaker
  app.post("/api/ai/assistant", async (req, res) => {
    try {
      const { message, context } = req.body;
      const ai = getAI();

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: `Contexto institucional:\nInstitución: Bachillerato Militarizado Reynosa\nCiclo: 2026-2027 Semestre A\n\nDatos actuales:\n${JSON.stringify(context || {}, null, 2)}\n\nPregunta / Solicitud del usuario:\n${message}`,
        config: {
          systemInstruction: `Eres el Asistente Inteligente de Horarios y Gestión Académica del Bachillerato Militarizado Reynosa.
Ayudas al Subdirector Académico y coordinadores a resolver dudas sobre la plantilla docente, distribución de cargas horarias, asignaturas militares (Liderazgo, Instrucción de Orden Cerrado, Pista de Adiestramiento), asignaturas académicas y especialidades (Electrónica, Programación, Recursos Humanos).
Sé conciso, estructurado, amable y preciso.`,
        },
      });

      res.json({
        success: true,
        reply: response.text,
      });
    } catch (error: any) {
      console.error("AI Assistant error:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Error en el asistente IA",
      });
    }
  });

  // Vite development middleware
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
    console.log(`BMR Schedule server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
