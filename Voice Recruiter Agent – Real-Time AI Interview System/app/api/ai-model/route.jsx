import { QUESTIONS_PROMPT } from "@/app/services/Constants";
import { NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req) {
  try {
    const { jobPosition, jobDescription, duration, type } = await req.json();

    // 🚫 Validate required inputs
    if (!jobPosition || !jobDescription || !duration || !type) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // 🧠 Prompt generation
    const FINAL_PROMPT = QUESTIONS_PROMPT
      .replace("{{job Title}}", jobPosition)
      .replace("{{jobDescription}}", jobDescription)
      .replace("{{duration}}", duration)
      .replace("{{type}}", type);

    // 🛰️ AI Client
    const openai = new OpenAI({
      baseURL: "https://openrouter.ai/api/v1",
      apiKey: process.env.OPENROUTER_API_KEY,
    });

    // 📝 AI Completion
    const completion = await openai.chat.completions.create({
      model: "deepseek/deepseek-r1-0528:free",
      messages: [{ role: "user", content: FINAL_PROMPT }],
    });

    const rawContent = completion.choices?.[0]?.message?.content?.trim();

    if (!rawContent) {
      return NextResponse.json(
        { error: "No content received from AI" },
        { status: 500 }
      );
    }

    // 🧹 Clean & Extract JSON Block
    const start = rawContent.indexOf("{");
    const end = rawContent.lastIndexOf("}");
    if (start === -1 || end === -1) {
      console.error("JSON block not found:\n", rawContent);
      return NextResponse.json(
        { error: "JSON format not found in AI response" },
        { status: 500 }
      );
    }

    const jsonString = rawContent.substring(start, end + 1);
    let parsed;
    try {
      parsed = JSON.parse(jsonString);
    } catch (err) {
      console.error("Failed to parse JSON:\n", jsonString, "\nError:", err);
      return NextResponse.json(
        { error: "Invalid JSON returned by AI" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      content: JSON.stringify(parsed), 
    });
  } catch (e) {
    console.error("Internal Error:", e);
    return NextResponse.json(
      { error: e.message || "Unexpected server error" },
      { status: 500 }
    );
  }
}
