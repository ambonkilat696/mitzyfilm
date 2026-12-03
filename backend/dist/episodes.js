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
exports.getEpisodes = void 0;
const providerErrors_1 = require("./providerErrors");
const getCinemetaMeta_1 = require("./getCinemetaMeta");
const cinemeta_1 = require("./cinemeta");
const getEpisodes = function (_a) {
    return __awaiter(this, arguments, void 0, function* ({ url, providerContext, }) {
        const { axios, cheerio, commonHeaders: headers } = providerContext;
        console.log("getEpisodeLinks", url);
        try {
            const context = (0, cinemeta_1.readEpisodeContext)(url);
            const res = yield axios.get(context.requestUrl, {
                headers: Object.assign(Object.assign({}, headers), { cookie: "ext_name=ojplmecpdpgccookcobabopnaifgidhf; cf_clearance=6yZYfXQxBgjaD1eacR5zZCz7njssbxjtSZZCElTOGk0-1764836255-1.2.1.1-bzHvDcDRLp6AAYo7qvGVzJ6Gk6zaqAepuGiGhAWCGYL.ZDpw5yI4TkUIXDgAnEhGCZ9J5X2_OagzgeMHZrd8rzeyAFQXj0dmYMErcfII7_Rhq5kZ4kAtS0tl9PtaNKKd2m4taIufySXCCstl3iNLMODTjbsW_KZi8U8DauOdGSAhBd1DCGxvLlAOM.snfkhb0yQiVJcLW8Bv9IeKQac0ar_TKkV6QexqNZYiyRXnE7E; xla=s4t", "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0" }),
            });
            const $ = cheerio.load(res.data);
            const container = $(".entry-content,.entry-inner");
            $(".unili-content,.code-block-1").remove();
            const episodes = [];
            container.find("h4").each((index, element) => {
                const el = $(element);
                const title = el
                    .text()
                    .replace(/\s+/g, " ")
                    .trim()
                    .replace(/^[-:\s]+|[-:\s]+$/g, "")
                    .replace(/^episodes?\s*:\s*/i, "Episode ");
                const link = el
                    .next("p")
                    .find('.btn-outline[style="background:linear-gradient(135deg,#ed0b0b,#f2d152); color: white;"]')
                    .parent()
                    .attr("href");
                if (title && link) {
                    episodes.push({ title, link });
                }
            });
            if (!context.imdbId || !context.season)
                return episodes;
            const cinemeta = yield (0, getCinemetaMeta_1.getCinemetaMeta)(context.imdbId, "series", providerContext);
            return (0, cinemeta_1.enrichEpisodes)(episodes, cinemeta.videos || [], context.season);
        }
        catch (err) {
            (0, providerErrors_1.throwProviderError)("valorafilm", "episodes", err);
        }
    });
};
exports.getEpisodes = getEpisodes;
