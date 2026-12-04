import {
    translateElements
} from "./shared-UXOR2RMK.js";
import {
    fetchLocale,
    loadFallbackTranslation
} from "./shared-SG552ETO.js";
import {
    readAppConfig
} from "./shared-TMCNPBCK.js";
import {
    getSelectedDesign
} from "./shared-6SJSRBQI.js";
var createDesignContentLoadedEvent = (localePath) => new CustomEvent("DesignContentLoaded", {
    detail: {
        localePath
    }
});
var applyDesignFromConfig = async ({
    designRootPath = "./designs",
    queryParamName = "design",
    cssSelector = "#main-css",
    localePathBuilder = (designPath) => `${designPath}/locale`,
    loadFallbackTranslation: loadFallbackTranslation2,
    macroses = {}
} = {}) => {
    var _a;
    const selectedDesign = getSelectedDesign(queryParamName);
    const oldHTML = document.body.innerHTML;
    if (selectedDesign) {
        let step = "design_page";
        try {
            const previewBannerNode = document.getElementById("preview_banner");
            const previewBannerStyleNode = document.getElementById("preview_banner_style");
            document.body.innerHTML = "";
            const designPath = `${designRootPath}/${selectedDesign}`;
            const designHTMLResponse = await fetch(`${designPath}/index.html`);
            let designHTMLText = await designHTMLResponse.text();
            if (!designHTMLText || designHTMLResponse.ok === false || designHTMLResponse.status === 404) {
                throw new Error("Design was defined in APP_CONFIG, but there is no such design");
            }
            designHTMLText = designHTMLText.split("./assets").join(`${designPath}/assets`);
            const oldDesignCSSLink = document.querySelector(cssSelector);
            oldDesignCSSLink == null ? void 0 : oldDesignCSSLink.remove();
            const script = document.createElement("script");
            script.src = `${designPath}/assets/script.js`;
            document.body.innerHTML = designHTMLText;
            if (previewBannerStyleNode && !document.getElementById("preview_banner_style")) {
                document.body.append(previewBannerStyleNode);
            }
            if (previewBannerNode) {
                document.body.append(previewBannerNode);
            }
            document.body.append(script);
            step = "translation";
            if (loadFallbackTranslation2) {
                await translateElements(
                    async () => {
                            try {
                                return await loadFallbackTranslation2(designPath);
                            } catch (error) {
                                step = "fallback_translation";
                                throw error;
                            }
                        },
                        macroses,
                        localePathBuilder(designPath)
                );
            }
            document.dispatchEvent(createDesignContentLoadedEvent(localePathBuilder(designPath)));
            return;
        } catch (err) {
            console.error(err);
            document.body.innerHTML = oldHTML;
            if (err instanceof Error) {
                (_a = window.syncMetric) == null ? void 0 : _a.call(window, {
                    event: "error",
                    errorMessage: err.message,
                    errorType: "CUSTOM",
                    errorSubType: "DesignChange",
                    contextExtra: {
                        visibility_state: document.visibilityState,
                        is_online: navigator.onLine,
                        step
                    }
                });
            }
        }
    }
    document.dispatchEvent(createDesignContentLoadedEvent());
};
var DREAM_COIN_PATH = "./designs/dream-coin";
var getLocalePath = (designPath) => designPath === DREAM_COIN_PATH ? `${designPath}/locale` : "./locales";
(async () => {
    var _a;
    const secondsValue = ((_a = readAppConfig().secondsLeftBeforeFinal) == null ? void 0 : _a.toString()) || "10";
    await applyDesignFromConfig({
        designRootPath: "./designs",
        queryParamName: "design",
        cssSelector: "#main-css",
        localePathBuilder: getLocalePath,
        loadFallbackTranslation: async (designPath) => {
            if (designPath === DREAM_COIN_PATH) {
                return await fetchLocale("en", `${designPath}/locale`);
            }
            return await loadFallbackTranslation();
        },
        macroses: {
            you_have_10_seconds_tap_to_earn: {
                macros: "{seconds}",
                macrosValue: secondsValue
            },
            you_have_10_seconds: {
                macros: "{seconds}",
                macrosValue: secondsValue
            },
            you_have_only_some_seconds: {
                macros: "{seconds}",
                macrosValue: secondsValue
            },
            you_have_some_seconds: {
                macros: "{seconds}",
                macrosValue: secondsValue
            }
        }
    });
})();