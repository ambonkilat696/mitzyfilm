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
exports.getBaseUrl = void 0;
const urlsEndpoint = "https://raw.githubusercontent.com/d0x-dev/airflix-providers/refs/heads/main/urls.json";
const cacheTtl = 60 * 60 * 1000;
function getCache() {
    var _a, _b, _c;
    const state = typeof providerGlobal !== "undefined" && providerGlobal
        ? providerGlobal
        : globalThis;
    (_a = state.__valoraFilmProviderBaseUrlCache__) !== null && _a !== void 0 ? _a : (state.__valoraFilmProviderBaseUrlCache__ = (_b = state.__airflixProviderBaseUrlCache__) !== null && _b !== void 0 ? _b : { expiresAt: 0 });
    (_c = state.__airflixProviderBaseUrlCache__) !== null && _c !== void 0 ? _c : (state.__airflixProviderBaseUrlCache__ = state.__valoraFilmProviderBaseUrlCache__);
    return state.__valoraFilmProviderBaseUrlCache__;
}
function fetchProviderUrls() {
    return __awaiter(this, void 0, void 0, function* () {
        const cache = getCache();
        if (cache.data && Date.now() < cache.expiresAt) {
            return cache.data;
        }
        if (cache.request) {
            return cache.request;
        }
        const request = fetch(urlsEndpoint)
            .then((response) => __awaiter(this, void 0, void 0, function* () {
            if (!response.ok) {
                throw new Error(`URL configuration request failed: ${response.status}`);
            }
            const data = (yield response.json());
            console.log("Fetched provider URL configuration");
            cache.data = data;
            cache.expiresAt = Date.now() + cacheTtl;
            return data;
        }))
            .catch((error) => {
            if (cache.data) {
                console.warn("Using stale provider URL configuration", error);
                return cache.data;
            }
            throw error;
        })
            .finally(() => {
            cache.request = undefined;
        });
        Object.defineProperty(cache, "request", {
            configurable: true,
            enumerable: false,
            value: request,
            writable: true,
        });
        return request;
    });
}
const getBaseUrl = (providerValue) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d, _e, _f;
    try {
        const providerUrls = yield fetchProviderUrls();
        if (providerValue === "valorafilm") {
            return ((_d = (_b = (_a = providerUrls["valorafilm"]) === null || _a === void 0 ? void 0 : _a.url) !== null && _b !== void 0 ? _b : (_c = providerUrls["airflix"]) === null || _c === void 0 ? void 0 : _c.url) !== null && _d !== void 0 ? _d : "https://vegamovies.catering");
        }
        return (_f = (_e = providerUrls[providerValue]) === null || _e === void 0 ? void 0 : _e.url) !== null && _f !== void 0 ? _f : "";
    }
    catch (error) {
        console.error(`Error fetching baseUrl: ${providerValue}`, error);
        if (providerValue === "valorafilm" || providerValue === "airflix") {
            return "https://vegamovies.catering";
        }
        throw error;
    }
});
exports.getBaseUrl = getBaseUrl;
