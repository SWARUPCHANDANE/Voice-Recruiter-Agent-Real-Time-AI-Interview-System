import { NextResponse } from "next/server";
import OpenAI from "openai";

const FEEDBACK_PROMPT = `{{conversation}}

Depends on this Interview Conversation between assistant and user, 

Give me feedback for user interview. Give me rating out of 10 for technical Skills, 

Communication, Problem Solving, Experience. Also give me summary in 3 lines 

about the interview and one line to let me know whether is recommended 

for hire or not with msg. Give me response in JSON format

{
  feedback:{
    rating:{
      techicalSkills:5,
      communication:6,
      problemSolving:4,
      experience:7
    },
    summary:"<3-line summary>",
    Recommendation:"Yes/No",
    RecommendationMsg:"<1-line message>"
  }
}
`;

export async function POST(req) {
  try {
    const { conversation } = await req.json();

    if (!Array.isArray(conversation) || !conversation.some(c => c?.content?.trim())) {
      return NextResponse.json({ error: "Conversation is missing or empty" }, { status: 400 });
    }

    const formattedConversation = conversation
      .map((msg) => `${msg.role.toUpperCase()}: ${msg.content}`)
      .join("\n");

    const prompt = FEEDBACK_PROMPT.replace("{{conversation}}", formattedConversation);

    const openai = new OpenAI({
      baseURL: "https://openrouter.ai/api/v1",
      apiKey: process.env.OPENROUTER_API_KEY,
    });

    const completion = await openai.chat.completions.create({
      model: "deepseek/deepseek-r1-0528:free",
      messages: [{ role: "user", content: prompt }],
    });

    const raw = completion.choices?.[0]?.message?.content?.trim();
    if (!raw) {
      return NextResponse.json({ error: "Empty response from AI" }, { status: 500 });
    }

    const match = raw.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, raw];
    const jsonText = match[1].trim();

    let parsed;
    try {
      parsed = JSON.parse(jsonText);
    } catch (err) {
      console.error("JSON parsing failed:", err, "\nRaw content:", jsonText);
      return NextResponse.json({ error: "Invalid JSON from AI" }, { status: 500 });
    }

    if (typeof parsed.feedback !== "object" || !parsed.feedback) {
      return NextResponse.json({ error: "'feedback' object missing or invalid" }, { status: 500 });
    }

    return NextResponse.json(parsed.feedback);
  } catch (e) {
    console.error("Feedback generation error:", e);
    return NextResponse.json(
      { error: "Something went wrong while generating feedback" },
      { status: 500 }
    );
  }
}
