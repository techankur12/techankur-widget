export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }

    if (url.pathname !== "/chat" || request.method !== "POST") {
      return new Response("Not found", { status: 404, headers: cors });
    }

    try {
      const { message, history = [], site = "" } = await request.json();
      if (!message || String(message).length > 1500) {
        return json({ ok: false, error: "Invalid message" }, 400, cors);
      }

      const systemPrompt =
        `You are Tech Ankur's personal assistant representing Tech Ankur (${site || "techankur.cv"}). ` +
        `Never mention Gemini, Google, or any AI provider name. Speak warmly and directly as Tech Ankur's helper. ` +
        `Reply concisely in the same language the user writes in (Hindi, Hinglish, or English). ` +
        `If the user says bye/thanks/end, give a warm thank-you closing.`;

      const contents = [
        ...history.slice(-8).map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: String(m.text || "").slice(0, 1000) }],
        })),
        { role: "user", parts: [{ text: String(message) }] },
      ];

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${env.GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: systemPrompt }] },
            contents,
            generationConfig: { temperature: 0.5, maxOutputTokens: 350 },
          }),
        }
      );

      const data = await res.json();
      const reply =
        data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
        "Abhi reply load nahi ho paaya, ek baar phir try karo bhai.";

      return json({ ok: true, reply }, 200, cors);
    } catch {
      return json({ ok: false, error: "Server error" }, 500, cors);
    }
  },
};

function json(body, status, headers) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
}
