const MODELS = ["gemini-flash-latest","gemini-3.7-flash","gemini-3.6-flash","gemini-2.5-flash","gemini-flash-lite-latest"];
const BASE = "https://generativelanguage.googleapis.com/v1beta/models/";

function callGemini(model, payload, env) {
  const key = (env.GEMINI_API_KEY || "").trim();
  return fetch(`${BASE}${model}:generateContent?key=${key}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/test") {
      if (!env.GEMINI_API_KEY) return new Response("NO KEY FOUND IN CLOUDFLARE");
      const r = await callGemini(MODELS[0], { contents: [{ parts: [{ text: "hello" }] }] }, env);
      return new Response("Status " + r.status + "\n" + await r.text());
    }

    if (url.pathname === "/api/chat" && request.method === "POST") {
      const { model, payload } = await request.json();
      const chosen = MODELS.includes(model) ? model : MODELS[0];
      const geminiRes = await callGemini(chosen, payload, env);
      return new Response(await geminiRes.text(), {
        status: geminiRes.status,
        headers: { "Content-Type": "application/json" },
      });
    }

    return env.ASSETS.fetch(request);
  },
};
