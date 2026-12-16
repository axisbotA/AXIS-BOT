const MODELS = ["gemini-flash-latest","gemini-3.7-flash","gemini-3.6-flash","gemini-2.5-flash","gemini-flash-lite-latest"];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/chat" && request.method === "POST") {
      const { model, payload } = await request.json();
      const chosen = MODELS.includes(model) ? model : MODELS[0];
      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${chosen}:generateContent?key=${env.GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await geminiRes.text();
      return new Response(data, {
        status: geminiRes.status,
        headers: { "Content-Type": "application/json" },
      });
    }

    return env.ASSETS.fetch(request);
  },
};
