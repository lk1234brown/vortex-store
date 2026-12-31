// Vercel serverless proxy for the independent Fortnite-API shop feed.
export default async function handler(request, response) {
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return response.status(405).json({ error: "Method not allowed" });
  }
  try {
    const upstream = await fetch("https://fortnite-api.com/v2/shop?language=en", {
      headers: { "Accept": "application/json" },
      cache: "no-store"
    });
    const body = await upstream.json();
    if (!upstream.ok) {
      return response.status(upstream.status).json({ error: "Fortnite shop data service returned an error." });
    }
    response.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
    return response.status(200).json(body);
  } catch (error) {
    console.error("Shop proxy error:", error);
    return response.status(502).json({ error: "Could not reach the Fortnite shop data service." });
  }
}
