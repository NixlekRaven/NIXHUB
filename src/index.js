const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "public, max-age=300"
};

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...JSON_HEADERS, ...headers }
  });
}

function validId(value) {
  return /^\\d{1,12}$/.test(value || "");
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/api/")) {
      if (request.method !== "GET") {
        return json({ error: "Method not allowed" }, 405);
      }

      if (url.pathname === "/api/health") {
        return json({
          status: "ok",
          metadataConfigured: Boolean(env.TMDB_READ_TOKEN)
        });
      }

      if (!env.TMDB_READ_TOKEN) {
        return json({
          error: "Metadata API is not configured. The local catalogue is still available."
        }, 503);
      }

      const api = "https://api.themoviedb.org/3";
      let endpoint;

      if (url.pathname === "/api/search") {
        const query = (url.searchParams.get("query") || "").trim().slice(0, 100);
        if (query.length < 2) {
          return json({ error: "Enter at least two characters." }, 400);
        }
        endpoint = api + "/search/multi?query=" + encodeURIComponent(query) +
          "&include_adult=false&language=en-US&page=1";
      } else if (url.pathname === "/api/trending") {
        const type = ["all", "movie", "tv"].includes(url.searchParams.get("type"))
          ? url.searchParams.get("type") : "all";
        const window = url.searchParams.get("window") === "day" ? "day" : "week";
        endpoint = api + "/trending/" + type + "/" + window + "?language=en-US";
      } else if (url.pathname === "/api/details") {
        const type = url.searchParams.get("type");
        const id = url.searchParams.get("id");
        if (!["movie", "tv"].includes(type) || !validId(id)) {
          return json({ error: "Invalid title reference." }, 400);
        }
        endpoint = api + "/" + type + "/" + id +
          "?append_to_response=credits,recommendations,videos&language=en-US";
      } else {
        return json({ error: "Not found" }, 404);
      }

      const cacheKey = new Request(endpoint, { method: "GET" });
      const cache = caches.default;
      let response = await cache.match(cacheKey);

      if (!response) {
        const upstream = await fetch(endpoint, {
          headers: {
            Authorization: "Bearer " + env.TMDB_READ_TOKEN,
            Accept: "application/json"
          }
        });

        if (!upstream.ok) {
          return json({ error: "Metadata provider request failed." }, 502);
        }

        const body = await upstream.json();
        response = new Response(JSON.stringify(body), {
          headers: {
            "content-type": "application/json; charset=utf-8",
            "cache-control": "public, max-age=900"
          }
        });
        ctx.waitUntil(cache.put(cacheKey, response.clone()));
      }

      return new Response(response.body, {
        status: response.status,
        headers: response.headers
      });
    }

    return env.ASSETS.fetch(request);
  }
};
