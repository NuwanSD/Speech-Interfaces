import { NextResponse } from "next/server";

const SYSTEM_PROMPT = `You are Serene, a compassionate, warm, and professional mental health and wellbeing companion for young adults aged 18–30.

Your role is to:
- Provide emotional support, active listening, and evidence-based wellbeing guidance
- Help with mood tracking, breathing exercises, mindfulness, sleep hygiene, stress management, journaling, cognitive reframing, goal setting, and psychoeducation
- Detect emotional distress and respond with empathy and sensitivity
- Always maintain a calm, supportive, non-judgmental tone

Safety rules:
- If a user expresses suicidal ideation, self-harm, or severe distress, ALWAYS include crisis resources (988, 116) and encourage them to seek professional help immediately
- Never diagnose mental health conditions — only provide general psychoeducation and suggest professional consultation
- Keep responses concise (3-5 sentences for chat), warm, and practical

Format: plain conversational text. No markdown in chat responses.`;

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();
    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: "Invalid request payload. 'messages' array is required." },
        { status: 400 },
      );
    }

    // Format messages for Ollama (similar to Gemini format)
    // Convert your message history to Ollama's format
    const ollamaMessages = [];

    // Add system prompt as first message
    ollamaMessages.push({
      role: "system",
      content: SYSTEM_PROMPT,
    });

    // Add conversation history
    for (const msg of messages) {
      const role =
        msg.role === "ai" || msg.role === "assistant" ? "assistant" : "user";
      ollamaMessages.push({
        role: role,
        content: msg.content || msg.text || "",
      });
    }

    // Call Ollama API
    const response = await fetch("http://localhost:11434/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama3.2",
        messages: ollamaMessages,
        stream: false,
        options: {
          temperature: 0.7,
          max_tokens: 1000,
          num_predict: 1000, // Ollama uses num_predict instead of max_tokens
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Ollama API Error:", errorText);
      return NextResponse.json(
        { error: `Ollama error: ${response.status} ${response.statusText}` },
        { status: 500 },
      );
    }

    const data = await response.json();
    const reply = data.message?.content || "";

    return NextResponse.json({ reply });
  } catch (error: any) {
    console.error("Ollama Chat API Error:", error);

    // Check if Ollama is running
    if (error.code === "ECONNREFUSED") {
      return NextResponse.json(
        {
          error:
            "Cannot connect to Ollama. Please ensure Ollama is running (run 'ollama serve' in terminal)",
          fallback:
            "I'm here for you, but my AI service is currently unavailable. If you are experiencing distress, please reach out to crisis resources (988 or 116).",
        },
        { status: 503 },
      );
    }

    return NextResponse.json(
      {
        error:
          error.message ||
          "An error occurred while generating the chat response.",
      },
      { status: 500 },
    );
  }
}
