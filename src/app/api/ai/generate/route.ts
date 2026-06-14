import { NextResponse } from "next/server";

const SYSTEM_PROMPT = `You are Serene, a compassionate, warm, and professional mental health and wellbeing companion for young adults aged 18–30.

Your role is to:
- Provide emotional support, active listening, and evidence-based wellbeing guidance
- Always maintain a calm, supportive, non-judgmental tone

Format: Return your response with a clear structure, using line breaks between sections. Do not use markdown symbols or asterisks; use clean plain text.`;

const EXERCISE_PROMPTS: Record<string, string> = {
  mindfulness: `Provide a brief guided mindfulness body scan meditation for a young adult feeling stressed. Write it in second person, step by step, as if speaking directly. Keep it to 5 steps, each 1-2 sentences. Make it warm and calming.`,
  sleep: `Give 6 practical sleep hygiene tips tailored for a young adult aged 18-30 who struggles with sleep. Be specific and actionable. Format as a numbered list with a brief explanation for each.`,
  reframing: `Provide a 5-step cognitive reframing exercise to help challenge negative thoughts. Write it as an interactive guide the user can follow right now. Include example thought patterns and how to reframe them.`,
  goals: `Create a SMART goal-setting mini-workshop for improving mental wellbeing. Include 3 example wellbeing goals (sleep, exercise, social connection) broken down into SMART format. Keep it practical and motivating.`,
  stress: `Provide 5 evidence-based stress management techniques specifically for academic and workplace stress in young adults. Include one grounding technique (5-4-3-2-1), one time management tip, and three others. Be practical.`,
};

const INFO_PROMPTS: Record<string, string> = {
  anxiety: `Explain anxiety in simple, non-clinical language for a young adult. Cover: what anxiety is, common signs and symptoms, when it becomes a disorder, and 3 practical coping strategies. End with when to seek professional help.`,
  depression: `Explain depression clearly and compassionately for a young adult. Cover: what depression is vs feeling sad, common signs, why it happens, and 3 evidence-based ways to manage it. End with when to seek professional help.`,
  "stress vs burnout": `Explain the difference between stress and burnout for a young adult. Include: key differences, warning signs of each, and 4 recovery strategies for burnout. Keep it clear, practical, and compassionate.`,
  "panic attacks": `Explain panic attacks in reassuring, clear language for a young adult. Cover: what happens in the body, why they occur, 3 in-the-moment coping techniques, and when to seek professional help. Be reassuring throughout.`,
};

// Helper function to call Ollama
async function callOllama(prompt: string, systemInstruction: string) {
  const ollamaMessages = [
    { role: "system", content: systemInstruction },
    { role: "user", content: prompt },
  ];

  const response = await fetch("http://localhost:11434/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "llama3.2",
      messages: ollamaMessages,
      stream: false,
      options: {
        temperature: 0.7,
        num_predict: 1000,
      },
    }),
  });

  if (!response.ok) {
    throw new Error(
      `Ollama API error: ${response.status} ${response.statusText}`,
    );
  }

  const data = await response.json();
  return data.message?.content || "";
}

export async function POST(req: Request) {
  try {
    const { type } = await req.json();
    if (!type) {
      return NextResponse.json(
        { error: "Missing parameter: type" },
        { status: 400 },
      );
    }

    // First, check if Ollama is running
    try {
      const healthCheck = await fetch("http://localhost:11434/api/tags");
      if (!healthCheck.ok) {
        throw new Error("Ollama not responding");
      }
    } catch (healthError) {
      return NextResponse.json(
        {
          error:
            "Ollama is not running. Please start Ollama with 'ollama serve'",
          fallback:
            "Offline Demo: This content is generated locally since Ollama is not configured.\n\n1. Take a slow deep breath.\n2. Relax your shoulders.\n3. Remember you are doing the best you can.",
        },
        { status: 503 },
      );
    }

    let prompt = "";
    let systemInstruction = SYSTEM_PROMPT;

    if (type === "journal") {
      systemInstruction =
        "You are a mental health journaling coach. Return exactly 3 journal prompts, numbered 1-3, plain text only. No preamble, no other text.";
      prompt =
        "Generate 3 unique, thoughtful journaling prompts for a young adult working on their mental wellbeing. Make them emotionally insightful and open-ended. Return ONLY the 3 prompts as a numbered list, no preamble.";
    } else if (EXERCISE_PROMPTS[type]) {
      prompt = EXERCISE_PROMPTS[type];
      systemInstruction =
        SYSTEM_PROMPT +
        "\n\nFormat your response with clear structure. Use numbered lists where appropriate. No markdown asterisks — use plain text with line breaks.";
    } else if (INFO_PROMPTS[type]) {
      prompt = INFO_PROMPTS[type];
      systemInstruction =
        SYSTEM_PROMPT +
        "\n\nFormat your response clearly with line breaks between sections. Use plain text, no asterisks or markdown symbols.";
    } else {
      // Treat type as a direct topic if it doesn't match predefined ones
      prompt = `Provide comforting psychoeducational information and actionable coping tips about "${type}" for a young adult. Use plain text, no asterisks or markdown symbols.`;
    }

    const responseText = await callOllama(prompt, systemInstruction);
    return NextResponse.json({ text: responseText });
  } catch (error: any) {
    console.error("Ollama Generate API Error:", error);
    return NextResponse.json(
      { error: error.message || "An error occurred while generating content." },
      { status: 500 },
    );
  }
}
