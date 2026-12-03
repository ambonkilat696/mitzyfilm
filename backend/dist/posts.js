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
exports.getSearchPosts = exports.getPosts = void 0;
const getBaseUrl_1 = require("./getBaseUrl");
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
const getPosts = (_a) => __awaiter(void 0, [_a], void 0, function* ({ filter, page, providerValue, signal, providerContext, }) {
    const { axios, cheerio } = providerContext;
    const baseUrl = yield (0, getBaseUrl_1.getBaseUrl)(providerValue || "valorafilm");
    console.log("valoraFilmGetPosts baseUrl:", providerValue, baseUrl);
    const url = filter
        ? `${baseUrl}/${filter}/page/${page}/`
        : `${baseUrl}/page/${page}/`;
    console.log("valoraFilmGetPosts url:", url);
    return posts(baseUrl, url, signal, headers, axios, cheerio);
});
exports.getPosts = getPosts;
const getSearchPosts = (_a) => __awaiter(void 0, [_a], void 0, function* ({ searchQuery, page, providerValue, signal, providerContext, }) {
    const { axios, cheerio } = providerContext;
    const baseUrl = yield (0, getBaseUrl_1.getBaseUrl)(providerValue || "valorafilm");
    console.log("valoraFilmGetPosts baseUrl:", providerValue, baseUrl);
    const url = `${baseUrl}/search.php?q=${searchQuery}&page=${page}`;
    console.log("valoraFilmGetPosts url:", url);
    try {
        const response = yield axios.get(url, {
            headers: Object.assign(Object.assign({}, headers), { Referer: baseUrl }),
            signal,
        });
        const data = response.data;
        const posts = [];
        if (data === null || data === void 0 ? void 0 : data.hits) {
            data.hits.forEach((hit) => {
                const doc = hit.document;
                const postUrl = new URL(doc.permalink, `${baseUrl}/`);
                const post = {
                    title: doc.post_title.replace("Download", "").trim(),
                    link: `${postUrl.pathname}${postUrl.search}${postUrl.hash}`,
                    image: doc.post_thumbnail,
                };
                posts.push(post);
            });
        }
        return posts;
    }
    catch (error) {
        (0, providerErrors_1.throwProviderError)("valorafilm", "search posts", error);
    }
});
exports.getSearchPosts = getSearchPosts;
function posts(baseUrl_1, url_1, signal_1) {
    return __awaiter(this, arguments, void 0, function* (baseUrl, url, signal, headers = {}, axios, cheerio) {
        var _a, _b;
        try {
            const urlRes = yield fetch(url, {
                headers: Object.assign(Object.assign({}, headers), { Referer: baseUrl }),
                signal,
            });
            if (!urlRes.ok) {
                throw new Error(`HTTP ${urlRes.status} ${urlRes.statusText} | URL ${url}`);
            }
            const $ = cheerio.load(yield urlRes.text());
            const posts = [];
            (_b = (_a = $(".blog-items,.post-list,#archive-container,.movies-grid")) === null || _a === void 0 ? void 0 : _a.children("article,.entry-list-item,a")) === null || _b === void 0 ? void 0 : _b.each((index, element) => {
                var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o;
                const href = ((_b = (_a = $(element)) === null || _a === void 0 ? void 0 : _a.find("a")) === null || _b === void 0 ? void 0 : _b.attr("href")) || ((_c = $(element)) === null || _c === void 0 ? void 0 : _c.attr("href")) || "";
                const postUrl = new URL(href, `${baseUrl}/`);
                const post = {
                    title: (((_h = (_g = (_f = (_e = (_d = $(element)) === null || _d === void 0 ? void 0 : _d.find(".entry-title,.poster-title")) === null || _e === void 0 ? void 0 : _e.text()) === null || _f === void 0 ? void 0 : _f.replace("Download", "")) === null || _g === void 0 ? void 0 : _g.match(/^(.*?)\s*\((\d{4})\)|^(.*?)\s*\((Season \d+)\)/)) === null || _h === void 0 ? void 0 : _h[0]) ||
                        ((_l = (_k = (_j = $(element)) === null || _j === void 0 ? void 0 : _j.find("a")) === null || _k === void 0 ? void 0 : _k.attr("title")) === null || _l === void 0 ? void 0 : _l.replace("Download", "")) ||
                        ((_o = (_m = $(element)) === null || _m === void 0 ? void 0 : _m.find(".post-title,.poster-title").text()) === null || _o === void 0 ? void 0 : _o.replace("Download", "")) ||
                        "").trim(),
                    link: `${postUrl.pathname}${postUrl.search}${postUrl.hash}`,
                    image: $(element).find("a").find("img").attr("data-lazy-src") ||
                        $(element).find("a").find("img").attr("data-src") ||
                        $(element).find("a").find("img").attr("src") ||
                        $(element).find("img").attr("data-src") ||
                        $(element).find("img").attr("src") ||
                        "",
                };
                if (post.image.startsWith("//")) {
                    post.image = "https:" + post.image;
                }
                console.log("valoraFilmGetPosts post:", post);
                posts.push(post);
            });
            return posts;
        }
        catch (error) {
            (0, providerErrors_1.throwProviderError)("valorafilm", "posts", error);
        }
    });
}
