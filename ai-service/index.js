require("dotenv").config();
const express = require("express");
const cors = require("cors");
const OpenAI = require("openai");

const app = express();
app.use(cors());
app.use(express.json());

const openaiApiKey = process.env.OPENAI_API_KEY;

if (!openaiApiKey) {
  console.error("Missing OPENAI_API_KEY. Create a .env file with OPENAI_API_KEY=your_key_here and restart the service.");
  process.exit(1);
}

const client = new OpenAI({
  apiKey: openaiApiKey,
});

app.post("/generate/copy", async (req, res) => {
  const { clientName, industry, website, objective, audience, budget, tone } = req.body;

  try {
    const prompt = `You are a marketing strategist. Generate a campaign brief in valid JSON only for these inputs:\n- clientName: ${clientName}\n- industry: ${industry}\n- website: ${website}\n- objective: ${objective}\n- audience: ${audience}\n- budget: ${budget}\n- tone: ${tone}\n\nReturn a JSON object with keys: title, headlines (array of 3 strings), toneGuide, channels (array of objects with channel and allocation), visualConcept. Do not include any explanatory text outside the JSON.`;

    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 450,
    });

    const raw = response.choices?.[0]?.message?.content || "";
    let payload;

    try {
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      payload = JSON.parse(jsonMatch ? jsonMatch[0] : raw);
    } catch (parseError) {
      return res.status(500).json({ error: "AI returned invalid JSON.", raw });
    }

    res.json(payload);
  } catch (error) {
    res.status(500).json({ error: error.message || "AI service error" });
  }
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.listen(5002, () => console.log("AI Service running"));
