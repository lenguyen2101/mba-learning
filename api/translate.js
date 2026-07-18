// Vercel Serverless Function: /api/translate
// Proxies translation requests to the Anthropic API using a server-side key,
// so the ANTHROPIC_API_KEY never reaches the browser.
//
// Request:  POST { "text": "..." }
// Response: 200 { "vi": "..." }  |  4xx/5xx { "error": "..." }

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "ANTHROPIC_API_KEY is not configured on the server" });
  }

  const text = req.body && typeof req.body === "object" ? req.body.text : undefined;
  if (!text || typeof text !== "string" || !text.trim()) {
    return res.status(400).json({ error: "Missing 'text' in request body" });
  }

  const prompt =
    "You are helping a Vietnamese MBA student read an English management accounting textbook. " +
    "Translate the following English text into natural Vietnamese. If it is a technical " +
    "accounting/business term, give the standard Vietnamese term used in Vietnamese universities, " +
    "optionally with a very brief clarification in parentheses. Reply with ONLY the Vietnamese " +
    'translation, nothing else.\n\nText: "' + text + '"';

  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || "claude-haiku-4-5-20251001",
        max_tokens: 1000,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!r.ok) {
      const detail = await r.text();
      return res.status(502).json({ error: "Anthropic API error " + r.status, detail });
    }

    const data = await r.json();
    const vi = (data.content || [])
      .filter((c) => c.type === "text")
      .map((c) => c.text)
      .join(" ")
      .trim();

    if (!vi) return res.status(502).json({ error: "Empty response from model" });

    return res.status(200).json({ vi });
  } catch (e) {
    return res.status(500).json({ error: "Proxy failure: " + (e && e.message ? e.message : String(e)) });
  }
}
