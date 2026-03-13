import OpenAI from "openai";

if (!process.env.OPENAI_API_KEY) {
  console.warn("⚠️  OPENAI_API_KEY is not set. LLM features will not work.");
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || "missing",
});

export default openai;
