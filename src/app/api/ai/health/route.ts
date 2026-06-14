import { NextResponse } from "next/server";

export async function GET() {
  console.log("Health endpoint called");

  try {
    // Check if Ollama is running
    const response = await fetch("http://localhost:11434/api/tags", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(5000),
    });

    if (response.ok) {
      const data = await response.json();
      const models = data.models || [];
      const hasLlama32 = models.some((m: any) => m.name.includes("llama3.2"));

      console.log(
        "Ollama connected, models:",
        models.map((m: any) => m.name),
      );

      return NextResponse.json({
        status: "connected",
        service: "ollama",
        models: models.map((m: any) => m.name),
        hasLlama32: hasLlama32,
      });
    } else {
      return NextResponse.json(
        { status: "disconnected", error: "Ollama returned error" },
        { status: 503 },
      );
    }
  } catch (error: any) {
    console.error("Health check error:", error.message);

    let errorMessage = "Cannot connect to Ollama. ";
    if (error.message.includes("fetch failed")) {
      errorMessage +=
        "Make sure Ollama is running (run 'ollama serve' in terminal).";
    } else if (error.message.includes("timeout")) {
      errorMessage += "Connection timed out.";
    }

    return NextResponse.json(
      { status: "disconnected", error: errorMessage },
      { status: 503 },
    );
  }
}
