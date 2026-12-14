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
 return /^\d{1,12}$/.test(value || "");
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
     metadataConfigured: Boolean(env.TMDB_READ_TOKEN),
     playbackConfigured: Boolean(env.STREAM_API_KEY)
    });
   }

   if (url.pathname === "/api/player") {
    if (!env.STREAM_API_KEY) {
     return json({ error: " is not configured yet." }, 503, { "cache-control": "no-store" });
    }

    const type = url.searchParams.get("type");
    const id = url.searchParams.get("id");
    const season = url.searchParams.get("season");
    const episode = url.searchParams.get("episode");

    if (!["movie", "tv"].includes(type) || !validId(id)) {
     return json({ error: "Invalid playback reference." }, 400, { "cache-control": "no-store" });
    }

    let path = "/embed/movie/" + id;
    if (type === "tv") {
     if (!/^\d{1,3}$/.test(season || "") || !/^\d{1,3}$/.test(episode || "")) {
      return json({ error: "A valid season and episode are required for TV playback." }, 400, { "cache-control": "no-store" });
     }
     path = "/embed/tv/" + id + "/" + season + "/" + episode;
    }

    const embed = new URL(path, "https://api.codespecters.com");
    embed.searchParams.set("apikey", env.STREAM_API_KEY);
    return json({ embedUrl: embed.toString() }, 200, { "cache-control": "no-store" });
   }

   if (url.pathname === "/api/anime-trending") {
    const gql = "query { Page(page: 1, perPage: 24) { media(type: ANIME, sort: TRENDING_DESC, isAdult: false) { id title { romaji english native } description(asHtml: false) seasonYear averageScore genres coverImage { large } format episodes } } }";
    const upstream = await fetch("https://graphql.anilist.co", {
     method: "POST",
     headers: { "content-type": "application/json", "accept": "application/json" },
     body: JSON.stringify({ query: gql })
    });
    if (!upstream.ok) return json({ error: "Anime catalogue provider request failed." }, 502);
    const body = await upstream.json();
    const results = (body.data?.Page?.media || []).map(item => ({
     id: item.id, media_type: "anime", title: item.title || {}, description: (item.description || "").replace(/<[^>]*>/g, "").slice(0, 1200),
     seasonYear: item.seasonYear || null, averageScore: item.averageScore || 0, genres: item.genres || [],
     coverImage: item.coverImage || {}, format: item.format || "", episodes: item.episodes || null
    }));
    return json({ results }, 200, { "cache-control": "public, max-age=600" });
   }

   if (url.pathname === "/api/anime-details") {
    const id = url.searchParams.get("id");
    if (!validId(id)) return json({ error: "Invalid anime reference." }, 400);
    const gql = "query ($id: Int) { Media(id: $id, type: ANIME) { id idMal title { romaji english native } description(asHtml: false) seasonYear averageScore genres coverImage { large } format episodes status relations { edges { relationType node { id type format status episodes title { romaji english } } } } } }";
    const upstream = await fetch("https://graphql.anilist.co", {
     method: "POST",
     headers: { "content-type": "application/json", "accept": "application/json" },
     body: JSON.stringify({ query: gql, variables: { id: Number(id) } })
    });
    if (!upstream.ok) return json({ error: "Anime details provider request failed." }, 502);
    const body = await upstream.json();
    const item = body.data?.Media;
    if (!item) return json({ error: "Anime title not found." }, 404);
    return json({
     id: item.id, title: item.title?.english || item.title?.romaji || "Untitled",
     overview: (item.description || "").replace(/<[^>]*>/g, "").slice(0, 1200),
     release_date: item.seasonYear ? String(item.seasonYear) + "-01-01" : "",
     vote_average: Number(item.averageScore || 0) / 10,
     seasonYear: item.seasonYear || null, averageScore: item.averageScore || 0, genres: item.genres || [],
     poster_path: item.coverImage?.large || "", coverImage: item.coverImage || {},
     format: item.format || "", episodes: item.episodes || null,
     status: item.status || "", relations: item.relations || { edges: [] }
    }, 200, { "cache-control": "public, max-age=600" });
   }

   if (url.pathname === "/api/anime-search") {
    const query = (url.searchParams.get("query") || "").trim().slice(0, 100);
    if (query.length < 2) return json({ error: "Enter at least two characters." }, 400);
    const gql = "query ($search: String) { Page(page: 1, perPage: 24) { media(search: $search, type: ANIME, sort: SEARCH_MATCH, isAdult: false) { id idMal title { romaji english native } description(asHtml: false) seasonYear averageScore genres coverImage { large } format episodes } } }";
    const upstream = await fetch("https://graphql.anilist.co", {
     method: "POST",
     headers: { "content-type": "application/json", "accept": "application/json" },
     body: JSON.stringify({ query: gql, variables: { search: query } })
    });
    if (!upstream.ok) return json({ error: "Anime metadata provider request failed." }, 502);
    const body = await upstream.json();
    const results = (body.data?.Page?.media || []).map(item => ({
     id: item.id, media_type: "anime", title: item.title?.english || item.title?.romaji || "Untitled",
     original_title: item.title?.native || "", overview: (item.description || "").replace(/<[^>]*>/g, "").slice(0, 1200),
     release_date: item.seasonYear ? String(item.seasonYear) + "-01-01" : "",
     vote_average: Number(item.averageScore || 0) / 10, genres: item.genres || [],
     poster_path: item.coverImage?.large || "", format: item.format || "", episodes: item.episodes || null
    }));
    return json({ results });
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
   } else if (url.pathname === "/api/season") {
    const type = url.searchParams.get("type");
    const id = url.searchParams.get("id");
    const season = url.searchParams.get("season");
    if (type !== "tv" || !validId(id) || !/^\d{1,3}$/.test(season || "")) {
     return json({ error: "Invalid season reference." }, 400);
    }
    endpoint = api + "/tv/" + id + "/season/" + season + "?language=en-US";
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
