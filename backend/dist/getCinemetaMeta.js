"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCinemetaMeta = getCinemetaMeta;
exports.applyCinemetaMeta = applyCinemetaMeta;
exports.getCinemetaSeason = getCinemetaSeason;
exports.addCinemetaContext = addCinemetaContext;
exports.readCinemetaContext = readCinemetaContext;
exports.enrichCinemetaEpisodes = enrichCinemetaEpisodes;
const CINEMETA_BASE_URL = "https://v3-cinemeta.strem.io/meta";
const CONTEXT_KEY = "cinemetaMeta";
function isCinemetaPromise(value) {
    return typeof value.then === "function";
}
function getCache() {
    const state = typeof providerGlobal !== "undefined" && providerGlobal
        ? providerGlobal
        : globalThis;
    if (!state.__vegaCinemetaCache__ ||
        typeof state.__vegaCinemetaCache__ !== "object") {
        state.__vegaCinemetaCache__ = Object.create(null);
    }
    return state.__vegaCinemetaCache__;
}
function getCinemetaMeta(imdbId, type, providerContext) {
    if (!/^tt\d+$/.test(imdbId)) {
        return Promise.reject(new Error(`Invalid IMDb ID: ${imdbId}`));
    }
    const cache = getCache();
    const cached = cache[imdbId];
    if (cached) {
        if (isCinemetaPromise(cached)) {
            return cached;
        }
        if (cached.name && cached.imdb_id === imdbId) {
            return Promise.resolve(cached);
        }
        delete cache[imdbId];
    }
    const mediaType = type === "series" ? "series" : "movie";
    const url = `${CINEMETA_BASE_URL}/${mediaType}/${imdbId}.json`;
    const request = providerContext.axios
        .get(url)
        .then((response) => {
        var _a;
        const meta = (_a = response.data) === null || _a === void 0 ? void 0 : _a.meta;
        if (!(meta === null || meta === void 0 ? void 0 : meta.name) || meta.imdb_id !== imdbId) {
            throw new Error(`Cinemeta returned invalid metadata for ${imdbId}`);
        }
        cache[imdbId] = meta;
        return meta;
    })
        .catch((error) => {
        delete cache[imdbId];
        throw error;
    });
    cache[imdbId] = request;
    return request;
}
function applyCinemetaMeta(info, meta) {
    var _a;
    return Object.assign(Object.assign({}, info), { title: meta.name || info.title, image: meta.background || meta.poster || info.image, poster: meta.poster || info.poster, logo: meta.logo || undefined, synopsis: meta.description || info.synopsis, imdbId: "", tmdbId: ((_a = meta.moviedb_id) === null || _a === void 0 ? void 0 : _a.toString()) || undefined, type: meta.type || info.type, tags: meta.genres || meta.genre || undefined, cast: meta.cast || undefined, rating: meta.imdbRating || undefined });
}
function getCinemetaSeason(value) {
    if (/\bseason\s*:?\s*\d{1,2}\s*[-–&/]\s*(?:season\s*:?\s*)?\d{1,2}\b/i.test(value)) {
        return undefined;
    }
    const matches = [
        ...value.matchAll(/\bseason\s*:?\s*(\d{1,2})\b/gi),
        ...value.matchAll(/\bs(\d{1,2})(?=\s*e\d|\b)/gi),
    ].map((match) => Number(match[1]));
    const seasons = [...new Set(matches.filter((season) => season > 0))];
    return seasons.length === 1 ? seasons[0] : undefined;
}
function addCinemetaContext(url, imdbId, season) {
    const parsedUrl = new URL(url);
    parsedUrl.hash = `${CONTEXT_KEY}=${encodeURIComponent(JSON.stringify({ imdbId, season }))}`;
    return parsedUrl.href;
}
function readCinemetaContext(url) {
    const parsedUrl = new URL(url);
    const encoded = new URLSearchParams(parsedUrl.hash.slice(1)).get(CONTEXT_KEY);
    parsedUrl.hash = "";
    if (!encoded)
        return { requestUrl: parsedUrl.href };
    try {
        const context = JSON.parse(decodeURIComponent(encoded));
        if (/^tt\d+$/.test(context.imdbId) && Number.isInteger(context.season)) {
            return {
                requestUrl: parsedUrl.href,
                imdbId: context.imdbId,
                season: context.season,
            };
        }
    }
    catch (_a) {
        return { requestUrl: parsedUrl.href };
    }
    return { requestUrl: parsedUrl.href };
}
function getEpisodeNumber(title, season) {
    if (/\b(?:e\d+|episodes?\s*:?\s*\d+)\s*(?:[-–,&/]|\band\b)\s*(?:e|episodes?\s*:?\s*)?\d+/i.test(title)) {
        return undefined;
    }
    const explicitSeasons = [
        ...title.matchAll(/\bseason\s*:?\s*(\d{1,2})\b/gi),
        ...title.matchAll(/\bs(\d{1,2})\s*e\d{1,3}\b/gi),
    ].map((match) => Number(match[1]));
    if (explicitSeasons.some((value) => value !== season))
        return undefined;
    const matches = [
        ...title.matchAll(/\bs\d{1,2}\s*e(\d{1,3})\b/gi),
        ...title.matchAll(/\bepisodes?\s*:?\s*(\d{1,3})\b/gi),
        ...title.matchAll(/\bep\s*\.?:?\s*(\d{1,3})\b/gi),
        ...title.matchAll(/\be(\d{1,3})\b/gi),
    ].map((match) => Number(match[1]));
    const episodes = [...new Set(matches.filter((episode) => episode > 0))];
    return episodes.length === 1 ? episodes[0] : undefined;
}
function enrichCinemetaEpisodes(episodes, videos, season) {
    var _a;
    const videosByEpisode = new Map();
    let hasDuplicateVideo = false;
    for (const video of videos) {
        const episode = (_a = video.episode) !== null && _a !== void 0 ? _a : video.number;
        if (video.season !== season || !episode)
            continue;
        if (videosByEpisode.has(episode)) {
            hasDuplicateVideo = true;
            continue;
        }
        videosByEpisode.set(episode, video);
    }
    const matched = episodes.map((episode) => {
        const episodeNumber = getEpisodeNumber(episode.title, season);
        const video = episodeNumber
            ? videosByEpisode.get(episodeNumber)
            : undefined;
        const description = (video === null || video === void 0 ? void 0 : video.description) || (video === null || video === void 0 ? void 0 : video.overview);
        return { episode, episodeNumber, video, description };
    });
    const numbers = matched.map(({ episodeNumber }) => episodeNumber);
    const allMatched = episodes.length > 0 &&
        !hasDuplicateVideo &&
        matched.every(({ video }) => Boolean(video)) &&
        new Set(numbers).size === numbers.length;
    if (!allMatched)
        return episodes;
    return matched.map(({ episode, video, description }) => (Object.assign(Object.assign({}, episode), { description: description || episode.description, image: (video === null || video === void 0 ? void 0 : video.thumbnail) || episode.image })));
}
