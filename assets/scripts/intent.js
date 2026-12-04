import {
    hasUsableExitData,
    makeRedirect,
    reserveExit,
    setUsidParam
} from "./shared-XI6MZ77O.js";
import {
    isIframePreviewBridgeActive,
    parseConfig
} from "./shared-GDCXADHQ.js";
import "./shared-3FWCWNR4.js";
import "./shared-TMCNPBCK.js";
import "./shared-6SJSRBQI.js";
var getIntentUrl = (url) => {
    return `intent://${url.replace(/^(http(s)?(:)?)?\/\//, "")}#Intent;scheme=https;package=com.android.chrome;end`;
};
var createIntentLink = (intentId, intentIdParam) => {
    const url = new URL(window.location.href);
    if (intentId) {
        url.searchParams.set(intentIdParam, intentId);
    }
    setUsidParam(url);
    return getIntentUrl(url.href);
};
var ANDROID_IN_APP_RULES = [
    /\bwv\b/i,
    /; wv\)/i,
    /BytedanceWebview\/[0-9a-f]+/i,
    /\bTTWebView\b/i,
    /\bMetaIAB\b/i,
    /\bFB_IAB\b/i,
    /\bFBAN\b/i,
    /\bFBAV\b/i,
    /\bInstagram\b/i,
    /\bLine\//i,
    /\bMicroMessenger\//i,
    /\bTwitter\b/i
];
var isAndroidWebView = (userAgent) => /Android/i.test(userAgent) && ANDROID_IN_APP_RULES.some((rule) => rule.test(userAgent));
var isIosDevice = (userAgent) => /iPad|iPhone|iPod/.test(userAgent);
var isTikTokBrowser = (userAgent) => /BytedanceWebview\/[0-9a-fA-F]+/.test(userAgent);
var isTabUnderCopy = (searchParams) => Boolean(searchParams.get("tufc")) || Boolean(searchParams.get("step"));
var shouldSkipIntent = (searchParams, userAgent) => {
    return Boolean(searchParams.get("wv")) || isTabUnderCopy(searchParams) || isIosDevice(userAgent) || isTikTokBrowser(userAgent);
};
var syncIntentMetric = (event) => {
    var _a;
    (_a = window.syncMetric) == null ? void 0 : _a.call(window, {
        event
    });
};
var IN_APP_COPY_PARAM = "iawv";
var META_BROWSER = /\bFBAV\b|\bFB_IAB\b|\bFBAN\b|\bInstagram\b/i;
var TOUCH_CLICK_WINDOW_MS = 1e3;
var EXIT_RETRY_MS = 1e3;
var openInChrome = (intentUrl, userAgent) => {
    if (META_BROWSER.test(userAgent)) {
        window.location.href = intentUrl;
        return;
    }
    const frame = document.createElement("iframe");
    frame.setAttribute("style", "display:none");
    frame.setAttribute("aria-hidden", "true");
    frame.src = intentUrl;
    document.body.appendChild(frame);
};
var initSimpleIntent = (config) => {
    var _a;
    if (!hasUsableExitData((_a = config.intent) == null ? void 0 : _a.currentTab) || isIframePreviewBridgeActive()) return;
    const {
        searchParams
    } = new URL(window.location.href);
    const userAgent = window.navigator.userAgent;
    const isWebView = isAndroidWebView(userAgent);
    if (searchParams.has(IN_APP_COPY_PARAM)) {
        if (!isWebView && !isTabUnderCopy(searchParams)) syncIntentMetric("intent_chrome_load");
        return;
    }
    if (!isWebView || shouldSkipIntent(searchParams, userAgent)) return;
    let hasAttempted = false;
    let exitAttemptAt = Number.NEGATIVE_INFINITY;
    let wasHidden = false;
    let lastTouchAt = Number.NEGATIVE_INFINITY;
    const exit = () => {
        const now = Date.now();
        if (now - exitAttemptAt < EXIT_RETRY_MS) return;
        const isFirstAttempt = exitAttemptAt === Number.NEGATIVE_INFINITY;
        exitAttemptAt = now;
        void makeRedirect(config, "intent", isFirstAttempt, {
            reportOnPageHide: true
        });
    };
    const handleVisibilityChange = () => {
        if (document.visibilityState === "hidden") {
            wasHidden = true;
        } else if (wasHidden) {
            exit();
        }
    };
    const handleTap = (event) => {
        if (isIframePreviewBridgeActive()) return;
        if (event.type === "touchend" && !event.cancelable) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        const now = Date.now();
        if (event.type === "touchend") {
            lastTouchAt = now;
        } else if (now - lastTouchAt < TOUCH_CLICK_WINDOW_MS) {
            return;
        }
        if (hasAttempted) {
            exit();
            return;
        }
        hasAttempted = true;
        syncIntentMetric("intent_chrome_redirect");
        reserveExit("intent");
        document.addEventListener("visibilitychange", handleVisibilityChange);
        openInChrome(createIntentLink("1", IN_APP_COPY_PARAM), userAgent);
    };
    window.addEventListener("click", handleTap, true);
    window.addEventListener("touchend", handleTap, {
        capture: true,
        passive: false
    });
};
simpleIntent: initSimpleIntent(parseConfig());