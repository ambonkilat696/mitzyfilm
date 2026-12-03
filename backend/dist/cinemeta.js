"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.readEpisodeContext = exports.getSeasonNumber = exports.enrichEpisodes = exports.addEpisodeContext = void 0;
var getCinemetaMeta_1 = require("./getCinemetaMeta");
Object.defineProperty(exports, "addEpisodeContext", { enumerable: true, get: function () { return getCinemetaMeta_1.addCinemetaContext; } });
Object.defineProperty(exports, "enrichEpisodes", { enumerable: true, get: function () { return getCinemetaMeta_1.enrichCinemetaEpisodes; } });
Object.defineProperty(exports, "getSeasonNumber", { enumerable: true, get: function () { return getCinemetaMeta_1.getCinemetaSeason; } });
Object.defineProperty(exports, "readEpisodeContext", { enumerable: true, get: function () { return getCinemetaMeta_1.readCinemetaContext; } });
