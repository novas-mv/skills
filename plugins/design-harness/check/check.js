// Page rules: run INSIDE a rendered page. Stack-neutral: it reads the DOM, the
// stylesheets, and computed styles, so it works for any product.
// The driver sets window.__RULES (product rules) and window.__ENTRY (registry entry)
// before this file runs. The last expression is a JSON string: the report.
(() => {
  const R = window.__RULES || {};
  const E = window.__ENTRY || {};
  const out = { entry: E.page || document.title, viewport: innerWidth + "x" + innerHeight, hard: [], soft: [], info: {} };
  const add = (list, rule, msg, where) => out[list].push({ rule, msg, where: where || "" });
  const sel = (el) => {
    if (el.id) return "#" + el.id;
    const c = [...el.classList].slice(0, 2).join(".");
    return el.tagName.toLowerCase() + (c ? "." + c : "");
  };
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none";
  };
  const all = [...document.querySelectorAll("body *")].filter((e) => !["SCRIPT", "STYLE", "LINK", "META"].includes(e.tagName))
    .filter((e) => !(R.exclude_selectors || []).some((x) => e.closest(x)));

  // Rule: unknown-class. Every class used in the DOM must appear in some selector.
  const known = new Set();
  const tokens = {}; // custom property name -> raw value
  const tokenSels = {}; // custom property name -> scope selectors that declare it (e.g. ".ec .v2")
  const skippedSheets = []; // cross-origin sheets the page cannot read (e.g. CDN)
  // Token scopes: selectors whose custom properties count as tokens. Always :root, :host and html;
  // a product adds its own (e.g. EC 2.0 sets its tokens on ".ec") with rules.token_scopes.
  const tokenScopes = [":root", ":host", "html", ...(R.token_scopes || [])];
  // Each part of a selector list is read on its own, so Tailwind 4's ":root, :host" counts.
  // A part counts if it IS a scope, or ends in one after a descendant space
  // (".ec" also reads "html.d-col .ec"). ".ec .card" does not count: that is a component.
  // A root part may carry its own state: ":root.dark", "html[data-theme]", ":where(:root)".
  const rootPart = /^(?::root|:host|html|:where\((?::root|:host|html)[^)]*\))(?:[.:\[#][^\s>+~]*)?$/;
  const inScope = (x) => { x = x.trim(); return rootPart.test(x) || tokenScopes.some((t) => x === t || x.endsWith(" " + t)); };
  const sourceProps = new Set(); // every custom property a token source declares, on any selector
  // Token sources: rules.token_sources lists the stylesheets that ARE the design system
  // (substrings of their href; "(inline)" for <style> blocks). Only they declare tokens.
  // A custom property with a literal colour in any other sheet is a hard hit
  // (token-outside-source): page CSS must use var() of design-system tokens, not make its own.
  // Unset: every readable sheet counts, as before.
  const sources = R.token_sources || null;
  const isSource = (href) => !sources || sources.some((x) => (href || "(inline)").includes(x));
  const literalColour = /#[0-9a-f]{3,8}\b|\b(rgba?|hsla?|oklch|oklab|lab|lch|color)\(/i;
  const outside = {}; // "--name in file" -> count
  const short = (href) => (href || "(inline)").split("/").pop();
  const walk = (rs, href) => {
    for (const r of rs) {
      // @import: walk the imported sheet with its own href (classes and tokens live there too).
      if (r.styleSheet && r.href !== undefined && !r.cssRules) {
        let sub; try { sub = r.styleSheet.cssRules; } catch (e) { skippedSheets.push(r.styleSheet.href || r.href); continue; }
        walk(sub, r.styleSheet.href || r.href); continue;
      }
      if (r.cssRules) walk(r.cssRules, href);
      if (r.selectorText) for (const m of r.selectorText.matchAll(/\.((?:\\.|[\w-])+)/g)) known.add(m[1].replace(/\\(.)/g, "$1"));
      if (!r.style) continue;
      if (!isSource(href)) {
        for (const p of r.style) if (p.startsWith("--") && literalColour.test(r.style.getPropertyValue(p))) {
          const k = `${p} in ${short(href)}`; outside[k] = (outside[k] || 0) + 1;
        }
        continue;
      }
      for (const p of r.style) if (p.startsWith("--")) sourceProps.add(p);
      const scopeSels = (r.selectorText || "").split(",").map((x) => x.trim()).filter(inScope);
      if (scopeSels.length) {
        for (const p of r.style) if (p.startsWith("--")) {
          tokens[p] = r.style.getPropertyValue(p).trim();
          for (const x of scopeSels) (tokenSels[p] = tokenSels[p] || new Set()).add(x);
        }
      }
    }
  };
  for (const sheet of document.styleSheets) {
    let rules;
    try { rules = sheet.cssRules; } catch (e) { skippedSheets.push(sheet.href || "(inline)"); continue; }
    walk(rules, sheet.href);
  }
  // Tokens re-pointed on a body scope (e.g. "body.mk-buyer { --color-brand: ... }") also count:
  // read the computed value on <body> of every custom property a token source declares.
  // Only what cascades to <body> resolves there, so component-level properties stay out.
  const bodyStyle = getComputedStyle(document.body);
  for (const p of sourceProps) {
    const v = bodyStyle.getPropertyValue(p).trim();
    if (!v) continue;
    if (!(p in tokens)) tokens[p] = v;
    (tokenSels[p] = tokenSels[p] || new Set()).add("body");
  }
  for (const [k, n] of Object.entries(outside)) add("hard", "token-outside-source", `${k} sets a colour (${n}x); declare colours only in a token_sources sheet and use var() here`);
  const skip = new RegExp(R.ignore_class_prefixes ? "^(" + R.ignore_class_prefixes.join("|") + ")" : "^(mk-|js-|is-|has-)");
  const unknown = {};
  for (const el of all) for (const c of el.classList) if (!known.has(c) && !skip.test(c)) (unknown[c] = unknown[c] || []).push(sel(el));
  for (const [c, where] of Object.entries(unknown)) add(skippedSheets.length ? "soft" : "hard", "unknown-class", `class "${c}" is in no readable stylesheet (${where.length}x)` + (skippedSheets.length ? `; ${skippedSheets.length} cross-origin sheet(s) unreadable, so warning only` : ""), where[0]);

  // Rule: banned class prefixes (dead families).
  for (const el of all) for (const c of el.classList)
    for (const p of R.banned_class_prefixes || []) if (c.startsWith(p)) add("hard", "banned-class", `class "${c}" uses dead prefix "${p}"`, sel(el));

  // Rule: inline style attributes.
  // Narrow allowances, for data geometry (e.g. timeline bars placed with left/width):
  // rules.inline_style_allow_props: an inline style passes if it sets ONLY these properties.
  // rules.inline_style_allow_selectors: an inline style passes on elements that match one of these.
  const inl = all.filter((e) => e.getAttribute("style"));
  const allowProps = R.inline_style_allow_props || [];
  const allowSels = R.inline_style_allow_selectors || [];
  const inlineAllowed = (el) => {
    if (allowSels.some((x) => el.matches(x))) return true;
    return allowProps.length > 0 && el.style.length > 0 && [...el.style].every((p) => allowProps.includes(p));
  };
  let inlineAllowedCount = 0;
  if (R.inline_style !== "allow") for (const el of inl) {
    if (inlineAllowed(el)) { inlineAllowedCount++; continue; }
    add(R.inline_style === "warn" ? "soft" : "hard", "inline-style", `inline style="${el.getAttribute("style").slice(0, 60)}"`, sel(el));
  }

  // Rule: colours must come from tokens. Resolve token values to rgb, then compare computed colours.
  // Probes sit inside the first scoped element, so tokens that refer to other scoped tokens resolve.
  const probeHost = (R.token_scopes || []).map((x) => document.querySelector(x)).find(Boolean) || document.body;
  // A token declared in a nested scope (e.g. ".ec .v2 { --v2-h1: 48px }") only resolves inside
  // that scope, so var() is also read on a probe inside the first element that matches the
  // declaring selector. The cascade there picks the value for the current viewport.
  const hostsFor = (k) => {
    const hs = new Set([probeHost]);
    for (const x of tokenSels[k] || []) { try { const h = document.querySelector(x); if (h) hs.add(h); } catch (e) {} }
    return [...hs];
  };
  const probe = document.createElement("span");
  probeHost.appendChild(probe);
  const toRgb = (v) => { probe.style.color = ""; probe.style.color = v; return probe.style.color ? getComputedStyle(probe).color : null; };
  const tokenRgb = new Set();
  // Each token counts twice: its raw value, and its live value at the probe (var() resolves
  // tokens that refer to other tokens, and the cascade picks the scope that applies).
  for (const [k, v] of Object.entries(tokens)) for (const h of hostsFor(k)) {
    h.appendChild(probe);
    for (const x of [v, `var(${k})`]) { const c = toRgb(x); if (c) tokenRgb.add(c.replace(/\s+/g, "")); }
  }
  probe.remove();
  const okColour = (c) => {
    c = c.replace(/\s+/g, "");
    return c === "rgba(0,0,0,0)" || tokenRgb.has(c) || (R.allow_colours || []).includes(c) || /^rgba\(.*,0\)$/.test(c);
  };
  const offColour = {};
  for (const el of all) {
    if (!visible(el)) continue;
    const s = getComputedStyle(el);
    const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    const props = [["background-color", s.backgroundColor]];
    if (hasText) props.push(["color", s.color]);
    if (parseFloat(s.borderTopWidth) > 0) props.push(["border-color", s.borderTopColor]);
    for (const [p, c] of props) if (!okColour(c)) { const k = p + " " + c; (offColour[k] = offColour[k] || []).push(sel(el)); }
  }
  for (const [k, where] of Object.entries(offColour)) add(R.colours === "warn" ? "soft" : "hard", "off-token-colour", `${k} matches no token (${where.length}x)`, where[0]);

  // Rule: font sizes on the token scale.
  const scale = new Set();
  const p2 = document.createElement("span"); probeHost.appendChild(p2);
  // rules.type_tokens: extra token names on the type scale (regex source), e.g. fluid
  // display sizes like "^--d-(h1|h2)$". The --text-* scale is always read.
  const typeExtra = R.type_tokens ? new RegExp(R.type_tokens) : null;
  // --text-* sizes must match exactly. type_tokens sizes (fluid clamp()) get half a pixel of slack.
  const fluid = new Set();
  const isText = (k) => /^--text-(2xs|xs|sm|base|md|lg|xl|2xl|3xl|4xl)$/.test(k);
  for (const [k, v] of Object.entries(tokens)) if (isText(k) || (typeExtra && typeExtra.test(k))) for (const h of hostsFor(k)) {
    h.appendChild(p2);
    for (const x of [v, `var(${k})`]) { p2.style.fontSize = ""; p2.style.fontSize = x; if (p2.style.fontSize) (isText(k) ? scale : fluid).add(getComputedStyle(p2).fontSize); }
  }
  p2.remove();
  const offType = {};
  const fluidNums = [...fluid].map(parseFloat);
  if (scale.size || fluid.size) for (const el of all) {
    if (!visible(el) || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    const f = getComputedStyle(el).fontSize;
    // Slack only for fluid type_tokens sizes: clamp() rounds differently on the probe and the element.
    if (!scale.has(f) && !fluidNums.some((n) => Math.abs(n - parseFloat(f)) < 0.5)) (offType[f] = offType[f] || []).push(sel(el));
  }
  for (const [f, where] of Object.entries(offType)) add(R.type === "warn" ? "soft" : "hard", "off-scale-type", `font-size ${f} is not on the type scale (${where.length}x)`, where[0]);

  // Rule: touch targets on small screens.
  const minT = R.touch_min_px || 44;
  if (innerWidth <= (R.touch_below_width || 820)) {
    for (const el of document.querySelectorAll("a[href],button,input:not([type=hidden]),select,textarea,[role=button]")) {
      if (!visible(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.height < minT) add("soft", "touch-target", `${Math.round(r.height)}px tall, under ${minT}px`, sel(el));
    }
  }

  // Registry assertions (the part that makes "locked" testable).
  const text = document.body.innerText;
  for (const t of E.must_have_text || []) if (!text.includes(t)) add("hard", "must-have-text", `missing text "${t}"`);
  for (const t of E.must_not_have_text || []) if (text.includes(t)) add("hard", "must-not-have-text", `forbidden text "${t}"`);
  for (const s of E.must_have_selectors || []) if (!document.querySelector(s)) add("hard", "must-have-selector", `missing ${s}`);
  for (const [s, max] of Object.entries(E.max_count || {})) {
    const n = [...document.querySelectorAll(s)].filter(visible).length;
    if (n > max) add("hard", "max-count", `${n} visible ${s}, max ${max}`);
  }

  out.info = { elements: all.length, classes_known: known.size, tokens: Object.keys(tokens).length, token_scopes: tokenScopes, token_sources: sources, inline_styles_allowed: inlineAllowedCount, token_colours: tokenRgb.size, type_scale: [...scale], type_fluid: [...fluid], skipped_sheets: skippedSheets };
  return JSON.stringify(out);
})();
