const express = require("express");
const cors = require("cors");
const axios = require("axios");
const cheerio = require("cheerio");

const { getPosts, getSearchPosts } = require("./dist/posts");
const { getMeta } = require("./dist/meta");
const { getEpisodes } = require("./dist/episodes");

const app = express();
app.use(cors());
app.use(express.json());

const providerContext = {
  axios,
  cheerio,
  commonHeaders: {
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0",
  },
  openWebView: async () => {
    throw new Error("WebView not available on server");
  },
};

const providerValue = "valorafilm";

function mapPost(p) {
  return {
    id: p.link,
    type: "movie",
    title: p.title,
    poster: p.image,
    year: null,
    rating: null,
    genres: [],
    description: null,
  };
}

app.get("/", (req, res) => res.json({ status: "ok", service: "mitzyfilm-api" }));

app.get("/api/posts", async (req, res) => {
  try {
    const { page = "1", genre = "", type = "all" } = req.query;
    const filter = genre
      ? `category/movies-by-genres/${genre.toLowerCase()}`
      : type === "series"
      ? "web-series"
      : "";
    const controller = new AbortController();
    req.on("close", () => controller.abort());
    const posts = await getPosts({
      filter,
      page: Number(page),
      providerValue,
      signal: controller.signal,
      providerContext,
    });
    res.json({
      items: posts.map(mapPost),
      nextSkip: Number(page) + 1,
      hasMore: posts.length > 0,
    });
  } catch (err) {
    console.error("[/api/posts]", err.message);
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/search", async (req, res) => {
  try {
    const { q = "", page = "1" } = req.query;
    if (!q) return res.status(400).json({ error: "q required" });
    const posts = await getSearchPosts({
      searchQuery: q,
      page: Number(page),
      providerValue,
      signal: new AbortController().signal,
      providerContext,
    });
    res.json({
      items: posts.map(mapPost),
      nextSkip: Number(page) + 1,
      hasMore: posts.length > 0,
    });
  } catch (err) {
    console.error("[/api/search]", err.message);
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/meta/:type/:id", async (req, res) => {
  try {
    const { id } = req.params;
    
    // --- INI BAGIAN YANG DIUPDATE ---
    // Kalau id-nya belum ada http, kita tempelin base URL situs filmnya
    const fullLink = id.startsWith("http") ? id : `https://new1.vegamovies.lease${id.startsWith("/") ? id : "/" + id}`;
    
    const info = await getMeta({ link: fullLink, providerContext });
    
    res.json({
      title: info.title,
      poster: info.poster || info.image,
      year: null,
      runtime: null,
      rating: info.rating ? parseFloat(info.rating) : null,
      genres: info.tags || [],
      description: info.synopsis,
      cast: info.cast || [],
      trailer: null,
      type: info.type,
    });
  } catch (err) {
    console.error("[/api/meta]", err.message);
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/episodes/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const fullLink = id.startsWith("http") ? id : `https://new1.vegamovies.lease${id.startsWith("/") ? id : "/" + id}`;
    
    const info = await getMeta({ link: fullLink, providerContext });
    const epLink = info.linkList?.find((l) => l.episodesLink)?.episodesLink;
    if (!epLink) return res.json({ seasons: [] });
    const eps = await getEpisodes({ url: epLink, providerContext });
    res.json({
      seasons: [
        {
          season: 1,
          episodes: eps.map((e, i) => ({
            episode: i + 1,
            title: e.title,
            image: e.image || null,
            description: e.description || null,
            released: null,
          })),
        },
      ],
    });
  } catch (err) {
    console.error("[/api/episodes]", err.message);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`API running on port ${PORT}`));