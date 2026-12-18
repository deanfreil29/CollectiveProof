/* Cloudflare Web Analytics loader. Keep path rules in sync with lib/analytics/path.ts. */
(function () {
  var LDL_VALUE_PATH = "/ldl/[value]";
  var BP_VALUE_PATH = "/bp/[value]";
  var origStringify = JSON.stringify;

  function analyticsPathname(pathname) {
    var trimmed = pathname.replace(/\/+$/, "") || "/";
    if (/^\/ldl\/\d+$/.test(trimmed)) {
      return LDL_VALUE_PATH;
    }
    if (/^\/bp\/\d+$/.test(trimmed)) {
      return BP_VALUE_PATH;
    }
    return pathname;
  }

  function rewriteHealthUrlString(raw) {
    var trimmed = String(raw).trim();
    if (!trimmed) {
      return raw;
    }
    try {
      if (/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)) {
        var url = new URL(trimmed);
        url.pathname = analyticsPathname(url.pathname);
        return url.toString();
      }
    } catch (err) {
      // Fall through.
    }
    if (trimmed.charAt(0) === "/") {
      var cut = trimmed.search(/[?#]/);
      var path = cut === -1 ? trimmed : trimmed.slice(0, cut);
      var rest = cut === -1 ? "" : trimmed.slice(cut);
      return (
        analyticsPathname(path) +
        rest.replace(/\/ldl\/\d+(?=\/|$|[?#])/g, LDL_VALUE_PATH).replace(/\/bp\/\d+(?=\/|$|[?#])/g, BP_VALUE_PATH)
      );
    }
    return String(raw)
      .replace(/\/ldl\/\d+(?=\/|$|[?#])/g, LDL_VALUE_PATH)
      .replace(/\/bp\/\d+(?=\/|$|[?#])/g, BP_VALUE_PATH);
  }

  function rewriteHealthUrls(value) {
    if (typeof value === "string") {
      return rewriteHealthUrlString(value);
    }
    if (Array.isArray(value)) {
      return value.map(rewriteHealthUrls);
    }
    if (value && typeof value === "object") {
      var out = {};
      for (var key in value) {
        if (Object.prototype.hasOwnProperty.call(value, key)) {
          out[key] = rewriteHealthUrls(value[key]);
        }
      }
      return out;
    }
    return value;
  }

  function isRumPayload(value) {
    return (
      value &&
      typeof value === "object" &&
      typeof value.pageloadId === "string" &&
      value.versions != null &&
      typeof value.versions === "object"
    );
  }

  JSON.stringify = function (value, replacer, space) {
    if (isRumPayload(value)) {
      return origStringify.call(this, rewriteHealthUrls(value), replacer, space);
    }
    return origStringify.call(this, value, replacer, space);
  };

  var token = window.__CP_CF_BEACON;
  if (typeof token !== "string" || !token) {
    return;
  }

  var script = document.createElement("script");
  script.defer = true;
  script.src = "https://static.cloudflareinsights.com/beacon.min.js";
  script.setAttribute("data-cf-beacon", origStringify({ token: token, spa: true }));
  document.head.appendChild(script);
})();
