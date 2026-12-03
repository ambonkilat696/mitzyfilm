"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMeta = void 0;
const getBaseUrl_1 = require("./getBaseUrl");
const getCinemetaMeta_1 = require("./getCinemetaMeta");
const cinemeta_1 = require("./cinemeta");
const providerErrors_1 = require("./providerErrors");
const headers = {
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7",
    "Cache-Control": "no-store",
    "Accept-Language": "en-US,en;q=0.9",
    DNT: "1",
    "sec-ch-ua": '"Not_A Brand";v="8", "Chromium";v="120", "Microsoft Edge";v="120"',
    "sec-ch-ua-mobile": "?0",
    "sec-ch-ua-platform": '"Windows"',
    "Sec-Fetch-Dest": "document",
    "Sec-Fetch-Mode": "navigate",
    "Sec-Fetch-Site": "none",
    "Sec-Fetch-User": "?1",
    Cookie: "xla=s4t; _ga=GA1.1.1081149560.1756378968; _ga_BLZGKYN5PF=GS2.1.s1756378968$o1$g1$t1756378984$j44$l0$h0",
    "Upgrade-Insecure-Requests": "1",
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0",
};
function applyCinemeta(info, meta) {
    var _a;
    return Object.assign(Object.assign({}, info), { title: meta.name || info.title, image: meta.background || meta.poster || info.image, poster: meta.poster || info.poster, logo: meta.logo || undefined, synopsis: meta.description || info.synopsis, imdbId: "", tmdbId: ((_a = meta.moviedb_id) === null || _a === void 0 ? void 0 : _a.toString()) || undefined, type: meta.type || info.type, tags: meta.genres || meta.genre || undefined, cast: meta.cast || undefined, rating: meta.imdbRating || undefined });
}
const getMeta = (_a) => __awaiter(void 0, [_a], void 0, function* ({ link, providerContext, }) {
    var _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y;
    try {
        const { axios, cheerio } = providerContext;
        const currentBaseUrl = yield (0, getBaseUrl_1.getBaseUrl)("valorafilm");
        const url = new URL(link, `${currentBaseUrl}/`).href;
        console.log("url", url);
        const baseUrl = url.split("/").slice(0, 3).join("/");
        const response = yield axios.get(url, {
            headers: Object.assign(Object.assign({}, headers), { Referer: baseUrl }),
        });
        const $ = cheerio.load(response.data);
        const infoContainer = $(".entry-content, .post-inner, .post-content, .page-body");
        // title
        let title = $("h1.post-title").text().trim();
        if (!title) {
            const heading = infoContainer === null || infoContainer === void 0 ? void 0 : infoContainer.find("h3");
            const titleRegex = /Name: (.+)/;
            title = ((_d = (_c = (_b = heading === null || heading === void 0 ? void 0 : heading.next("p")) === null || _b === void 0 ? void 0 : _b.text()) === null || _c === void 0 ? void 0 : _c.match(titleRegex)) === null || _d === void 0 ? void 0 : _d[1]) || "";
        }
        // imdbId
        let imdbId = ((_f = (_e = $('a[href*="imdb.com"]').attr("href")) === null || _e === void 0 ? void 0 : _e.match(/tt\d+/)) === null || _f === void 0 ? void 0 : _f[0]) || "";
        if (!imdbId) {
            const heading = infoContainer === null || infoContainer === void 0 ? void 0 : infoContainer.find("h3");
            imdbId =
                ((_k = (_j = (_h = (_g = heading === null || heading === void 0 ? void 0 : heading.next("p")) === null || _g === void 0 ? void 0 : _g.find("a")) === null || _h === void 0 ? void 0 : _h.attr("href")) === null || _j === void 0 ? void 0 : _j.match(/tt\d+/g)) === null || _k === void 0 ? void 0 : _k[0]) ||
                    ((_l = infoContainer.text().match(/tt\d+/g)) === null || _l === void 0 ? void 0 : _l[0]) ||
                    "";
        }
        // type
        let type = "movie";
        const heading = infoContainer === null || infoContainer === void 0 ? void 0 : infoContainer.find("h3");
        const pageText = `${title} ${infoContainer.text()}`;
        if (((_o = (_m = heading === null || heading === void 0 ? void 0 : heading.next("p")) === null || _m === void 0 ? void 0 : _m.text()) === null || _o === void 0 ? void 0 : _o.includes("Series Name")) ||
            /\b(?:web\s+series|season\s*\d{1,2}|s\d{1,2}\s*e\d{1,3})\b/i.test(pageText)) {
            type = "series";
        }
        // synopsis
        let synopsis = "";
        const synopsisHeader = $("h3").filter((i, el) => $(el).text().includes("SYNOPSIS/PLOT") || $(el).text().includes("Plot"));
        if (synopsisHeader.length > 0) {
            synopsis = synopsisHeader.next("p").text().trim();
        }
        if (!synopsis) {
            const synopsisNode = //@ts-ignore
             (_t = (_s = (_r = (_q = (_p = infoContainer === null || infoContainer === void 0 ? void 0 : infoContainer.find("p")) === null || _p === void 0 ? void 0 : _p.next("h3,h4")) === null || _q === void 0 ? void 0 : _q.next("p")) === null || _r === void 0 ? void 0 : _r[0]) === null || _s === void 0 ? void 0 : _s.children) === null || _t === void 0 ? void 0 : _t[0];
            synopsis =
                synopsisNode && "data" in synopsisNode ? synopsisNode.data : "";
        }
        // image
        let image = ((_u = infoContainer === null || infoContainer === void 0 ? void 0 : infoContainer.find("img[data-lazy-src]")) === null || _u === void 0 ? void 0 : _u.attr("data-lazy-src")) ||
            ((_x = (_w = (_v = infoContainer === null || infoContainer === void 0 ? void 0 : infoContainer.find("img")) === null || _v === void 0 ? void 0 : _v.filter((i, el) => {
                const src = $(el).attr("src");
                return (!!src &&
                    !src.includes("logo") &&
                    !src.includes("svg") &&
                    !src.includes("placeholder") &&
                    !src.includes("icon"));
            })) === null || _w === void 0 ? void 0 : _w.first()) === null || _x === void 0 ? void 0 : _x.attr("src")) ||
            "";
        if (image.startsWith("//")) {
            image = "https:" + image;
        }
        console.log({ title, synopsis, image, imdbId, type });
        /// Links
        let hr = (_y = infoContainer === null || infoContainer === void 0 ? void 0 : infoContainer.first()) === null || _y === void 0 ? void 0 : _y.find("hr");
        // Try to find the HR before the download buttons if possible
        const firstButton = $(".dwd-button").first();
        if (firstButton.length > 0) {
            const containerP = firstButton.closest("p");
            let prev = containerP.prev();
            while (prev.length && !prev.is("hr")) {
                prev = prev.prev();
            }
            if (prev.is("hr")) {
                hr = prev;
            }
        }
        const list = hr === null || hr === void 0 ? void 0 : hr.nextAll();
        const links = [];
        list.each((index, element) => {
            var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
            element = $(element);
            // title
            const title = (element === null || element === void 0 ? void 0 : element.text()) || "";
            const quality = ((_a = element === null || element === void 0 ? void 0 : element.text().match(/\d+p\b/)) === null || _a === void 0 ? void 0 : _a[0]) || "";
            // movieLinks
            const movieLinks = (element === null || element === void 0 ? void 0 : element.next().find(".dwd-button").text().toLowerCase().includes("download")) ||
                element.next().find("a").text().toLowerCase().includes("download")
                ? ((_c = (_b = element === null || element === void 0 ? void 0 : element.next().find(".dwd-button")) === null || _b === void 0 ? void 0 : _b.parent()) === null || _c === void 0 ? void 0 : _c.attr("href")) ||
                    ((_d = element === null || element === void 0 ? void 0 : element.next().find("a[href]")) === null || _d === void 0 ? void 0 : _d.attr("href"))
                : "";
            // episode links
            const vcloudLinks = (_f = (_e = element === null || element === void 0 ? void 0 : element.next().find(".btn-outline[style*='#ed0b0b']")) === null || _e === void 0 ? void 0 : _e.parent()) === null || _f === void 0 ? void 0 : _f.attr("href");
            const episodesLink = (vcloudLinks
                ? vcloudLinks
                : (element === null || element === void 0 ? void 0 : element.next().find(".dwd-button").text().toLowerCase().includes("episode"))
                    ? (_h = (_g = element === null || element === void 0 ? void 0 : element.next().find(".dwd-button")) === null || _g === void 0 ? void 0 : _g.parent()) === null || _h === void 0 ? void 0 : _h.attr("href")
                    : "") ||
                ((_k = (_j = element === null || element === void 0 ? void 0 : element.next().find(".btn-outline[style*='#0ebac3']")) === null || _j === void 0 ? void 0 : _j.parent()) === null || _k === void 0 ? void 0 : _k.attr("href"));
            if (movieLinks || episodesLink) {
                links.push({
                    title,
                    directLinks: movieLinks
                        ? [{ title: "Movie", link: movieLinks, type: "movie" }]
                        : [],
                    episodesLink,
                    quality,
                });
            }
        });
        const websiteInfo = {
            title,
            synopsis,
            image,
            imdbId: "",
            type,
            linkList: links,
            webUrl: url,
        };
        if (!imdbId)
            return websiteInfo;
        const cinemeta = yield (0, getCinemetaMeta_1.getCinemetaMeta)(imdbId, type, providerContext);
        if (type === "series" && cinemeta.type === "series") {
            websiteInfo.linkList = websiteInfo.linkList.map((item) => {
                if (!item.episodesLink)
                    return item;
                const season = (0, cinemeta_1.getSeasonNumber)(item.title);
                if (!season)
                    return item;
                return Object.assign(Object.assign({}, item), { episodesLink: (0, cinemeta_1.addEpisodeContext)(new URL(item.episodesLink, url).href, imdbId, season) });
            });
        }
        return applyCinemeta(websiteInfo, cinemeta);
    }
    catch (error) {
        (0, providerErrors_1.throwProviderError)("valorafilm", "metadata", error);
    }
});
exports.getMeta = getMeta;
