(function () {
  "use strict";

  var WEB3FORMS_ACTION = "https://api.web3forms.com/submit";
  var WEB3FORMS_ACCESS_KEY = "b33b5051-7662-4638-88a6-dc1ef8bc88df";

  var TEMPLATE_HTML = [
    '<style>',
    '  :host {',
    '    position: fixed;',
    '    right: 18px;',
    '    bottom: 72px;',
    '    z-index: 100001;',
    '    font-family: "Open Sans", "Segoe UI", Roboto, Arial, sans-serif;',
    '    color: #1e293b;',
    '    box-sizing: border-box;',
    '  }',
    '  *, *::before, *::after { box-sizing: border-box; }',
    '  @keyframes sitFloatBob {',
    '    0%, 100% { transform: translateY(0); }',
    '    50% { transform: translateY(-5px); }',
    '  }',
    '  @keyframes sitPulseRing {',
    '    0% { transform: scale(0.92); opacity: 0.65; }',
    '    70% { transform: scale(1.24); opacity: 0; }',
    '    100% { transform: scale(1.24); opacity: 0; }',
    '  }',
    '  @keyframes sitEyeBlink {',
    '    0%, 44%, 48%, 100% { transform: scaleY(1); }',
    '    46% { transform: scaleY(0.15); }',
    '  }',
    '  @keyframes sitSheen {',
    '    0% { left: -60%; }',
    '    100% { left: 130%; }',
    '  }',
    '  @keyframes sitDrawerSlideIn {',
    '    from { transform: translateX(100%); opacity: 0.65; }',
    '    to { transform: translateX(0); opacity: 1; }',
    '  }',
    '  @keyframes sitFadeUp {',
    '    from { opacity: 0; transform: translateY(6px); }',
    '    to { opacity: 1; transform: translateY(0); }',
    '  }',
    '  .launcher-wrap {',
    '    position: relative;',
    '    display: inline-flex;',
    '    flex-direction: column;',
    '    align-items: flex-end;',
    '    gap: 8px;',
    '    animation: sitFloatBob 3.2s ease-in-out infinite;',
    '  }',
    '  .launcher-wrap[hidden] { display: none !important; }',
    '  .launcher-tip {',
    '    background: #ffffff;',
    '    color: #00275D;',
    '    border: 1px solid #cbd5e1;',
    '    border-radius: 12px;',
    '    padding: 6px 11px;',
    '    font-size: 12px;',
    '    font-weight: 700;',
    '    box-shadow: 0 8px 20px rgba(0, 39, 93, 0.14);',
    '    white-space: nowrap;',
    '    pointer-events: none;',
    '    transition: transform 0.2s ease, opacity 0.2s ease;',
    '  }',
    '  .launcher-wrap:hover .launcher-tip {',
    '    transform: translateY(-2px) scale(1.03);',
    '  }',
    '  .launcher {',
    '    position: relative;',
    '    overflow: hidden;',
    '    display: inline-flex;',
    '    align-items: center;',
    '    gap: 10px;',
    '    border: 1px solid rgba(255,255,255,0.28);',
    '    border-radius: 999px;',
    '    padding: 11px 18px 11px 13px;',
    '    background: linear-gradient(135deg, #00275D 0%, #106EEA 60%, #3284f1 100%);',
    '    color: #ffffff;',
    '    font-size: 14px;',
    '    font-weight: 700;',
    '    letter-spacing: 0.01em;',
    '    cursor: pointer;',
    '    box-shadow: 0 12px 30px rgba(0, 39, 93, 0.38);',
    '    transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.2s ease;',
    '  }',
    '  .launcher-pulse {',
    '    position: absolute;',
    '    right: 0;',
    '    bottom: 0;',
    '    width: 100%;',
    '    height: 46px;',
    '    border-radius: 999px;',
    '    background: rgba(16, 110, 234, 0.35);',
    '    pointer-events: none;',
    '    z-index: -1;',
    '    animation: sitPulseRing 2.4s cubic-bezier(0.16, 1, 0.3, 1) infinite;',
    '  }',
    '  .launcher::after {',
    '    content: "";',
    '    position: absolute;',
    '    top: 0;',
    '    left: -60%;',
    '    width: 45%;',
    '    height: 100%;',
    '    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.34), transparent);',
    '    transform: skewX(-22deg);',
    '    pointer-events: none;',
    '  }',
    '  .launcher:hover::after {',
    '    animation: sitSheen 0.7s ease forwards;',
    '  }',
    '  .launcher:hover {',
    '    transform: translateY(-2px) scale(1.04);',
    '    box-shadow: 0 16px 36px rgba(16, 110, 234, 0.45);',
    '  }',
    '  .launcher:active { transform: scale(0.97); }',
    '  .bot-avatar {',
    '    width: 28px;',
    '    height: 28px;',
    '    border-radius: 50%;',
    '    background: rgba(255,255,255,0.18);',
    '    display: inline-flex;',
    '    align-items: center;',
    '    justify-content: center;',
    '    transition: transform 0.25s ease;',
    '  }',
    '  .launcher:hover .bot-avatar { transform: rotate(-10deg) scale(1.1); }',
    '  .bot-eye { transform-origin: center; animation: sitEyeBlink 4.2s infinite; }',
    '  .launcher-dot {',
    '    width: 8px;',
    '    height: 8px;',
    '    border-radius: 50%;',
    '    background: #34d399;',
    '    box-shadow: 0 0 0 3px rgba(52, 211, 153, 0.28);',
    '  }',
    '  .launcher:focus-visible, .icon-btn:focus-visible, .opt-btn:focus-visible, .submit-btn:focus-visible, .secondary-btn:focus-visible, .conf-action-btn:focus-visible {',
    '    outline: 2px solid #3284f1;',
    '    outline-offset: 2px;',
    '  }',
    '  .panel {',
    '    position: fixed;',
    '    top: 0;',
    '    right: 0;',
    '    bottom: 0;',
    '    width: min(440px, 100vw);',
    '    height: 100vh;',
    '    height: 100dvh;',
    '    max-height: 100dvh;',
    '    background: #ffffff;',
    '    border-radius: 0;',
    '    border-left: 1px solid #cbd5e1;',
    '    box-shadow: -14px 0 44px rgba(15, 23, 42, 0.25);',
    '    display: flex;',
    '    flex-direction: column;',
    '    overflow: hidden;',
    '    z-index: 100002;',
    '    animation: sitDrawerSlideIn 0.24s cubic-bezier(0.16, 1, 0.3, 1);',
    '  }',
    '  .panel[hidden], .launcher[hidden] { display: none !important; }',
    '  .header {',
    '    display: flex;',
    '    align-items: center;',
    '    justify-content: space-between;',
    '    gap: 10px;',
    '    padding: 16px 18px;',
    '    background: linear-gradient(135deg, #00275D 0%, #0b4aa2 100%);',
    '    color: #ffffff;',
    '    flex-shrink: 0;',
    '  }',
    '  .header-title { font-size: 16px; font-weight: 700; margin: 0; line-height: 1.25; }',
    '  .header-sub { font-size: 12px; opacity: 0.88; margin: 3px 0 0; }',
    '  .header-actions { display: flex; gap: 7px; align-items: center; }',
    '  .icon-btn {',
    '    border: 1px solid rgba(255,255,255,0.3);',
    '    background: rgba(255,255,255,0.14);',
    '    color: #ffffff;',
    '    border-radius: 8px;',
    '    width: 32px;',
    '    height: 32px;',
    '    display: inline-flex;',
    '    align-items: center;',
    '    justify-content: center;',
    '    font-size: 17px;',
    '    line-height: 1;',
    '    cursor: pointer;',
    '    transition: background 0.15s ease;',
    '  }',
    '  .icon-btn:hover { background: rgba(255,255,255,0.26); }',
    '  .messages {',
    '    flex: 1 1 auto;',
    '    min-height: 0;',
    '    overflow-y: auto;',
    '    padding: 16px;',
    '    background: #f8fafc;',
    '    display: flex;',
    '    flex-direction: column;',
    '    gap: 10px;',
    '    scroll-behavior: smooth;',
    '  }',
    '  .msg {',
    '    max-width: 90%;',
    '    padding: 11px 14px;',
    '    border-radius: 13px;',
    '    font-size: 13.5px;',
    '    line-height: 1.5;',
    '    word-wrap: break-word;',
    '    animation: sitFadeUp 0.18s ease;',
    '  }',
    '  .msg-bot {',
    '    align-self: flex-start;',
    '    background: #ffffff;',
    '    border: 1px solid #e2e8f0;',
    '    color: #0f172a;',
    '    border-bottom-left-radius: 4px;',
    '    box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04);',
    '  }',
    '  .msg-user {',
    '    align-self: flex-end;',
    '    background: #106EEA;',
    '    color: #ffffff;',
    '    border-bottom-right-radius: 4px;',
    '  }',
    '  .msg-error {',
    '    align-self: stretch;',
    '    background: #fef2f2;',
    '    border: 1px solid #fecaca;',
    '    color: #991b1b;',
    '    font-size: 12.5px;',
    '  }',
    '  .inline-options-group {',
    '    display: flex;',
    '    flex-wrap: wrap;',
    '    gap: 8px;',
    '    margin: 2px 0 6px;',
    '    padding: 10px;',
    '    background: #ffffff;',
    '    border: 1px solid #e2e8f0;',
    '    border-radius: 12px;',
    '    animation: sitFadeUp 0.18s ease;',
    '  }',
    '  .inline-options-group.is-locked {',
    '    background: #f8fafc;',
    '    border-color: #e2e8f0;',
    '  }',
    '  .opt-btn {',
    '    border: 1px solid #bfd7fb;',
    '    background: #f0f7ff;',
    '    color: #00275D;',
    '    border-radius: 999px;',
    '    padding: 8px 13px;',
    '    font-size: 12.5px;',
    '    font-weight: 600;',
    '    cursor: pointer;',
    '    text-align: left;',
    '    transition: transform 0.14s ease, background 0.14s ease, color 0.14s ease, border-color 0.14s ease;',
    '  }',
    '  .opt-btn:hover:not(:disabled) {',
    '    background: #106EEA;',
    '    border-color: #106EEA;',
    '    color: #ffffff;',
    '    transform: translateY(-1px);',
    '  }',
    '  .opt-btn.is-cta:not(:disabled) {',
    '    background: #00275D;',
    '    border-color: #00275D;',
    '    color: #ffffff;',
    '  }',
    '  .opt-btn.is-cta:hover:not(:disabled) { background: #106EEA; border-color: #106EEA; }',
    '  .opt-btn:disabled,',
    '  .opt-btn.is-muted-disabled {',
    '    opacity: 0.48;',
    '    background: #f1f5f9;',
    '    border-color: #cbd5e1;',
    '    color: #64748b;',
    '    cursor: not-allowed;',
    '    transform: none;',
    '    box-shadow: none;',
    '  }',
    '  .opt-btn.is-chosen:disabled {',
    '    opacity: 0.92;',
    '    background: #e0edff;',
    '    border-color: #106EEA;',
    '    color: #00275D;',
    '    cursor: not-allowed;',
    '  }',
    '  .quote-confirm-card {',
    '    align-self: stretch;',
    '    background: #ffffff;',
    '    border: 1.5px solid #10b981;',
    '    border-radius: 12px;',
    '    padding: 13px;',
    '    box-shadow: 0 6px 18px rgba(16, 185, 129, 0.12);',
    '    animation: sitFadeUp 0.2s ease;',
    '  }',
    '  .quote-confirm-eyebrow {',
    '    font-size: 10.5px;',
    '    font-weight: 800;',
    '    text-transform: uppercase;',
    '    letter-spacing: 0.05em;',
    '    color: #047857;',
    '    margin: 0 0 4px;',
    '  }',
    '  .quote-confirm-id {',
    '    font-size: 15px;',
    '    font-weight: 800;',
    '    color: #00275D;',
    '    margin: 0 0 8px;',
    '    word-break: break-all;',
    '  }',
    '  .quote-confirm-meta {',
    '    font-size: 12px;',
    '    color: #334155;',
    '    line-height: 1.5;',
    '    margin: 0 0 10px;',
    '  }',
    '  .quote-confirm-actions {',
    '    display: flex;',
    '    flex-wrap: wrap;',
    '    gap: 8px;',
    '  }',
    '  .conf-action-btn {',
    '    border-radius: 8px;',
    '    padding: 7px 12px;',
    '    font-size: 12px;',
    '    font-weight: 700;',
    '    cursor: pointer;',
    '    border: 1px solid #00275D;',
    '    background: #00275D;',
    '    color: #ffffff;',
    '  }',
    '  .conf-action-btn.is-secondary {',
    '    background: #ffffff;',
    '    color: #00275D;',
    '  }',
    '  .lead-form {',
    '    flex-shrink: 0;',
    '    padding: 14px 16px;',
    '    background: #ffffff;',
    '    border-top: 2px solid #e2e8f0;',
    '    display: flex;',
    '    flex-direction: column;',
    '    gap: 8px;',
    '    overflow-y: auto;',
    '    max-height: 62vh;',
    '  }',
    '  .lead-form[hidden] { display: none !important; }',
    '  .lead-title { font-size: 13.5px; font-weight: 700; color: #00275D; margin: 0 0 2px; }',
    '  .field-label { font-size: 11.5px; font-weight: 600; color: #475569; margin-bottom: 2px; display: block; }',
    '  .field-input, .field-select, .field-textarea {',
    '    width: 100%;',
    '    padding: 8px 10px;',
    '    border: 1px solid #cbd5e1;',
    '    border-radius: 8px;',
    '    font-size: 13px;',
    '    font-family: inherit;',
    '    color: #0f172a;',
    '    background: #ffffff;',
    '  }',
    '  .field-input:focus, .field-select:focus, .field-textarea:focus {',
    '    outline: none;',
    '    border-color: #106EEA;',
    '    box-shadow: 0 0 0 3px rgba(16, 110, 234, 0.14);',
    '  }',
    '  .form-error { font-size: 12px; color: #b91c1c; margin: 0; min-height: 16px; }',
    '  .form-actions { display: flex; gap: 8px; margin-top: 4px; }',
    '  .submit-btn {',
    '    flex: 1;',
    '    border: none;',
    '    border-radius: 8px;',
    '    padding: 10px 12px;',
    '    background: #00275D;',
    '    color: #ffffff;',
    '    font-size: 13px;',
    '    font-weight: 700;',
    '    cursor: pointer;',
    '  }',
    '  .submit-btn:hover:not(:disabled) { background: #106EEA; }',
    '  .submit-btn:disabled { opacity: 0.65; cursor: not-allowed; }',
    '  .secondary-btn {',
    '    border: 1px solid #cbd5e1;',
    '    border-radius: 8px;',
    '    padding: 10px 12px;',
    '    background: #ffffff;',
    '    color: #334155;',
    '    font-size: 13px;',
    '    font-weight: 600;',
    '    cursor: pointer;',
    '  }',
    '  .turnstile-slot-wrap { margin-top: 2px; min-height: 0; }',
    '  .footer-note {',
    '    flex-shrink: 0;',
    '    padding: 7px 14px 9px;',
    '    background: #f8fafc;',
    '    border-top: 1px solid #eef2f7;',
    '    font-size: 11px;',
    '    color: #64748b;',
    '    text-align: center;',
    '  }',
    '  @media (max-width: 480px) {',
    '    :host { right: 12px; bottom: 68px; }',
    '    .panel { width: 100vw; }',
    '  }',
    '  @media (prefers-reduced-motion: reduce) {',
    '    .launcher-wrap, .launcher-pulse, .bot-eye, .panel, .msg, .inline-options-group { animation: none !important; }',
    '    .launcher::after { display: none; }',
    '  }',
    '</style>',
    '<div class="launcher-wrap">',
    '  <div class="launcher-tip">Chat &amp; Get Instant Quote</div>',
    '  <span class="launcher-pulse" aria-hidden="true"></span>',
    '  <button type="button" class="launcher" aria-haspopup="dialog" aria-expanded="false" aria-label="Open SimpleiTech Interactive Assistant">',
    '    <span class="bot-avatar" aria-hidden="true">',
    '      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">',
    '        <rect x="4" y="7" width="16" height="12" rx="4"></rect>',
    '        <path d="M12 3v4"></path>',
    '        <circle cx="12" cy="2.5" r="1.2" fill="currentColor"></circle>',
    '        <circle class="bot-eye" cx="9.5" cy="13" r="1.2" fill="currentColor"></circle>',
    '        <circle class="bot-eye" cx="14.5" cy="13" r="1.2" fill="currentColor"></circle>',
    '      </svg>',
    '    </span>',
    '    <span>Ask SimpleITech</span>',
    '    <span class="launcher-dot" aria-hidden="true"></span>',
    '  </button>',
    '</div>',
    '<section class="panel" role="dialog" aria-label="SimpleiTech Interactive Assistant" hidden>',
    '  <header class="header">',
    '    <div>',
    '      <h2 class="header-title">SimpleITech Assistant</h2>',
    '      <p class="header-sub">Interactive guide &amp; instant quotation</p>',
    '    </div>',
    '    <div class="header-actions">',
    '      <button type="button" class="icon-btn reset-btn" title="Restart conversation" aria-label="Restart conversation">&#8635;</button>',
    '      <button type="button" class="icon-btn close-btn" title="Close chat" aria-label="Close chat">&times;</button>',
    '    </div>',
    '  </header>',
    '  <div class="messages" aria-live="polite"></div>',
    '  <form class="lead-form" novalidate hidden>',
    '    <p class="lead-title">Get Your Official Quotation Number</p>',
    '    <div>',
    '      <label class="field-label" for="sit-lead-name">Full Name *</label>',
    '      <input id="sit-lead-name" class="field-input" name="name" type="text" required minlength="2" maxlength="120" placeholder="Your full name" autocomplete="name">',
    '    </div>',
    '    <div>',
    '      <label class="field-label" for="sit-lead-email">Email Address *</label>',
    '      <input id="sit-lead-email" class="field-input" name="email" type="email" required maxlength="254" placeholder="you@company.com" autocomplete="email">',
    '    </div>',
    '    <div>',
    '      <label class="field-label" for="sit-lead-phone">Mobile / WhatsApp (with country code) *</label>',
    '      <input id="sit-lead-phone" class="field-input" name="phone" type="tel" required maxlength="40" placeholder="+91 98765 43210" autocomplete="tel">',
    '    </div>',
    '    <div>',
    '      <label class="field-label" for="sit-lead-work">Estimated Work Duration</label>',
    '      <select id="sit-lead-work" class="field-select" name="estimatedWork">',
    '        <option value="Not sure yet">Not sure yet</option>',
    '        <option value="1 day">1 day</option>',
    '        <option value="2 days">2 days</option>',
    '        <option value="3 days">3 days</option>',
    '        <option value="4 days">4 days</option>',
    '      </select>',
    '    </div>',
    '    <div>',
    '      <label class="field-label" for="sit-lead-notes">Project Scope / Questions (Optional)</label>',
    '      <textarea id="sit-lead-notes" class="field-textarea" name="notes" rows="2" maxlength="1500" placeholder="Timeline, goals, or requirements..."></textarea>',
    '    </div>',
    '    <div class="turnstile-slot-wrap"><slot name="turnstile"></slot></div>',
    '    <p class="form-error" aria-live="polite"></p>',
    '    <div class="form-actions">',
    '      <button type="button" class="secondary-btn cancel-lead-btn">Back</button>',
    '      <button type="submit" class="submit-btn">Get Quotation &amp; Send</button>',
    '    </div>',
    '  </form>',
    '  <div class="footer-note">SimpleITech Guided Assistant &bull; Official Quote Generator</div>',
    '</section>'
  ].join("\n");

  function generateUuidV4() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    var bytes = new Uint8Array(16);
    if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
      crypto.getRandomValues(bytes);
    } else {
      for (var i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
    }
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    var hex = Array.prototype.map.call(bytes, function (b) {
      return b.toString(16).padStart(2, "0");
    });
    return (
      hex.slice(0, 4).join("") + "-" +
      hex.slice(4, 6).join("") + "-" +
      hex.slice(6, 8).join("") + "-" +
      hex.slice(8, 10).join("") + "-" +
      hex.slice(10, 16).join("")
    );
  }

  function hashString(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16) + ":" + str.length;
  }

  function resolveApiBase(attrUrl) {
    try {
      var params = new URLSearchParams(window.location.search || "");
      var override = params.get("chat_api");
      if (override) return override.replace(/\/+$/, "");

      var host = (window.location.hostname || "").toLowerCase();
      var isLocal = host === "localhost" || host === "127.0.0.1" || host === "[::1]";
      if (isLocal) {
        if (String(window.location.port) === "8080") {
          return "";
        }
        return "http://127.0.0.1:8787";
      }
    } catch (_) {}

    if (attrUrl !== null && attrUrl !== undefined) {
      return String(attrUrl).trim().replace(/\/+$/, "");
    }
    return "https://simpleitech-services-api.sencillatech.workers.dev";
  }

  function formatIstNowString() {
    try {
      return new Intl.DateTimeFormat("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Asia/Kolkata"
      }).format(new Date()) + " IST";
    } catch (_) {
      return new Date().toISOString();
    }
  }

  function deriveJourneySummary(events) {
    var ignored = /^(start over|back\b|request\b|schedule\b|talk to\b|book\b|discuss\b)/i;
    var labels = [];
    var trail = [];
    var price = "";
    for (var i = 0; i < events.length; i++) {
      var ev = events[i];
      if (!ev || ev.type !== "button_click") continue;
      var lbl = String(ev.label || "").trim();
      if (!lbl) continue;
      trail.push(lbl);
      var pm = lbl.match(/₹\s?[0-9,]+(?:\s*\/\s*mo|\+)?/i);
      if (pm) price = pm[0];
      if (!ignored.test(lbl) && labels.indexOf(lbl) === -1) {
        labels.push(lbl);
      }
    }
    return {
      services: labels.length ? labels.slice(-3).join(", ") : "IT Consulting (Chatbot Inquiry)",
      estimate: price ? price + " (Indicative Chatbot Guide)" : "Custom Quote Pending",
      trail: trail.length ? trail.join(" -> ") : "Direct Quote Form"
    };
  }

  var turnstileScriptPromise = null;
  function loadTurnstileApi() {
    if (window.turnstile && typeof window.turnstile.render === "function") {
      return Promise.resolve(window.turnstile);
    }
    if (turnstileScriptPromise) return turnstileScriptPromise;
    turnstileScriptPromise = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      s.async = true;
      s.defer = true;
      s.onload = function () {
        if (window.turnstile) resolve(window.turnstile);
        else reject(new Error("Turnstile failed to initialize"));
      };
      s.onerror = function () {
        turnstileScriptPromise = null;
        reject(new Error("Could not load Cloudflare Turnstile script"));
      };
      document.head.appendChild(s);
    });
    return turnstileScriptPromise;
  }

  class SimpleiTechChatElement extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      this.shadowRoot.innerHTML = TEMPLATE_HTML;

      this.sessionId = generateUuidV4();
      this.startedAt = null;
      this.events = [];
      this.transcript = [];
      this.lastNodeRenderedAt = Date.now();
      this.flushedSignature = "";
      this.submitted = false;
      this.capFlushed = false;
      this.flows = null;
      this.currentNodeId = null;
      this.isOpen = false;
      this.isLoadingFlows = false;
      this.isSubmitting = false;
      this.turnstileWidgetId = null;
      this.turnstileToken = "";
      this.turnstileContainer = null;

      this.$launcherWrap = this.shadowRoot.querySelector(".launcher-wrap");
      this.$launcher = this.shadowRoot.querySelector(".launcher");
      this.$panel = this.shadowRoot.querySelector(".panel");
      this.$messages = this.shadowRoot.querySelector(".messages");
      this.$leadForm = this.shadowRoot.querySelector(".lead-form");
      this.$formError = this.shadowRoot.querySelector(".form-error");
      this.$submitBtn = this.shadowRoot.querySelector(".submit-btn");

      this._onPageHide = this._handleExitFlush.bind(this, "pagehide");
      this._onVisibilityChange = function () {
        if (document.visibilityState === "hidden") {
          this._handleExitFlush("visibility_hidden");
        }
      }.bind(this);
      this._onKeyDown = function (e) {
        if (e.key === "Escape" && this.isOpen) {
          this.closeWidget();
        }
      }.bind(this);

      this._bindEvents();
    }

    connectedCallback() {
      window.addEventListener("pagehide", this._onPageHide);
      document.addEventListener("visibilitychange", this._onVisibilityChange);
      document.addEventListener("keydown", this._onKeyDown);
    }

    disconnectedCallback() {
      window.removeEventListener("pagehide", this._onPageHide);
      document.removeEventListener("visibilitychange", this._onVisibilityChange);
      document.removeEventListener("keydown", this._onKeyDown);
    }

    getFlowsUrl() {
      return this.getAttribute("flows-url") || "/chat-flows.json";
    }

    getApiBase() {
      return resolveApiBase(this.getAttribute("api-url"));
    }

    getTurnstileSiteKey() {
      return (this.getAttribute("turnstile-site-key") || "").trim();
    }

    _bindEvents() {
      var self = this;

      this.$launcher.addEventListener("click", function () {
        self.openWidget();
      });

      this.shadowRoot.querySelector(".close-btn").addEventListener("click", function () {
        self.closeWidget();
      });

      this.shadowRoot.querySelector(".reset-btn").addEventListener("click", function () {
        self.restartFlow();
      });

      this.shadowRoot.querySelector(".cancel-lead-btn").addEventListener("click", function () {
        self._cancelLeadForm();
      });

      this.$leadForm.addEventListener("submit", function (e) {
        e.preventDefault();
        self._submitLeadForm();
      });
    }

    _recordEvent(ev) {
      if (!this.startedAt) {
        this.startedAt = new Date().toISOString();
      }
      var item = Object.assign({}, ev, { ts: new Date().toISOString() });
      this.events.push(item);

      if (this.events.length >= 25 && !this.capFlushed && !this.submitted) {
        this.capFlushed = true;
        this.flushSession("cap");
      }
    }

    _scrollToBottom() {
      if (this.$messages) {
        this.$messages.scrollTop = this.$messages.scrollHeight;
      }
    }

    _appendMessage(role, text) {
      var el = document.createElement("div");
      el.className = "msg " + (role === "user" ? "msg-user" : role === "error" ? "msg-error" : "msg-bot");
      el.textContent = text;
      this.$messages.appendChild(el);
      this._scrollToBottom();
    }

    _lockOptionGroup(groupEl, chosenBtn) {
      if (!groupEl || groupEl.getAttribute("data-locked") === "true") return;
      groupEl.setAttribute("data-locked", "true");
      if (groupEl.classList && typeof groupEl.classList.add === "function") {
        groupEl.classList.add("is-locked");
      } else {
        groupEl.className = (groupEl.className || "") + " is-locked";
      }

      var btns = groupEl.children || [];
      for (var i = 0; i < btns.length; i++) {
        var b = btns[i];
        b.disabled = true;
        b.setAttribute("aria-disabled", "true");
        if (chosenBtn && b === chosenBtn) {
          if (b.classList && typeof b.classList.add === "function") {
            b.classList.add("is-chosen");
          } else {
            b.className = (b.className || "") + " is-chosen";
          }
          if (String(b.textContent || "").indexOf("✓ ") !== 0) {
            b.textContent = "✓ " + b.textContent;
          }
        } else {
          if (b.classList && typeof b.classList.add === "function") {
            b.classList.add("is-muted-disabled");
          } else {
            b.className = (b.className || "") + " is-muted-disabled";
          }
        }
      }
    }

    _lockAllOpenOptionGroups() {
      var children = this.$messages ? (this.$messages.children || []) : [];
      for (var i = 0; i < children.length; i++) {
        var child = children[i];
        if (
          child &&
          String(child.className || "").indexOf("inline-options-group") !== -1 &&
          child.getAttribute("data-locked") !== "true"
        ) {
          this._lockOptionGroup(child, null);
        }
      }
    }

    computePayloadSignature() {
      return hashString(
        JSON.stringify({
          sessionId: this.sessionId,
          eventsCount: this.events.length,
          lastEventTs: this.events.length ? this.events[this.events.length - 1].ts : "",
          transcriptCount: this.transcript.length,
          submitted: this.submitted
        })
      );
    }

    openWidget() {
      if (this.isOpen) return;
      this.isOpen = true;
      this.$panel.hidden = false;
      if (this.$launcherWrap) this.$launcherWrap.hidden = true;
      this.$launcher.hidden = true;
      this.$launcher.setAttribute("aria-expanded", "true");

      this._recordEvent({ type: "widget_open", pageUrl: window.location.pathname });

      if (!this.flows && !this.isLoadingFlows) {
        this._loadAndStartFlows();
      }
    }

    closeWidget() {
      if (!this.isOpen) return;
      this.isOpen = false;
      this.$panel.hidden = true;
      if (this.$launcherWrap) this.$launcherWrap.hidden = false;
      this.$launcher.hidden = false;
      this.$launcher.setAttribute("aria-expanded", "false");

      this._recordEvent({ type: "widget_close", nodeId: this.currentNodeId });
      this.flushSession("widget_close");
    }

    restartFlow() {
      this._lockAllOpenOptionGroups();
      if (this.submitted) {
        this.sessionId = generateUuidV4();
        this.startedAt = null;
        this.events = [];
        this.transcript = [];
        this.flushedSignature = "";
        this.submitted = false;
        this.capFlushed = false;
      }
      if (!this.flows) {
        this._loadAndStartFlows();
        return;
      }
      this.$leadForm.hidden = true;
      this.$formError.textContent = "";
      this._startNode(this.flows.start, true);
    }

    _loadAndStartFlows() {
      var self = this;
      this.isLoadingFlows = true;
      var loading = document.createElement("div");
      loading.className = "msg msg-bot";
      loading.textContent = "Loading assistant guide...";
      this.$messages.appendChild(loading);

      fetch(this.getFlowsUrl(), { cache: "no-cache" })
        .then(function (res) {
          if (!res.ok) throw new Error("Unable to load assistant flow (" + res.status + ")");
          return res.json();
        })
        .then(function (cfg) {
          loading.remove();
          if (!cfg || !cfg.start || !cfg.nodes || !cfg.nodes[cfg.start]) {
            throw new Error("Invalid flow configuration");
          }
          self.flows = cfg;
          self.isLoadingFlows = false;
          self._startNode(cfg.start, true);
        })
        .catch(function (err) {
          loading.remove();
          self.isLoadingFlows = false;
          self._appendMessage("error", "Could not load chat guide right now. Please complete the form below or email sales@simpleitech.com.");
          self._renderOptionsGroup([{ label: "Request Quotation / Callback", action: "collect_lead" }]);
          console.warn("[SimpleiTechChat] Flow load error:", err);
        });
    }

    _startNode(nodeId, isFlowStart) {
      if (!this.flows || !this.flows.nodes[nodeId]) return;
      var node = this.flows.nodes[nodeId];
      this.currentNodeId = nodeId;
      this.lastNodeRenderedAt = Date.now();

      if (isFlowStart) {
        this._recordEvent({ type: "flow_start", nodeId: nodeId });
      }

      this._appendMessage("bot", node.message);
      this.transcript.push({
        role: "bot",
        nodeId: nodeId,
        text: node.message,
        ts: new Date().toISOString()
      });

      this._renderOptionsGroup(node.options || []);
    }

    _renderOptionsGroup(options) {
      var self = this;
      this.$leadForm.hidden = true;

      var group = document.createElement("div");
      group.className = "inline-options-group";
      group.setAttribute("role", "group");
      group.setAttribute("aria-label", "Response options");

      options.forEach(function (opt) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "opt-btn" + (opt.action === "collect_lead" ? " is-cta" : "");
        btn.textContent = opt.label;
        btn.addEventListener("click", function () {
          self._handleOptionClick(opt, group, btn);
        });
        group.appendChild(btn);
      });

      this.$messages.appendChild(group);
      this._scrollToBottom();
      return group;
    }

    _handleOptionClick(opt, groupEl, clickedBtn) {
      if (groupEl && groupEl.getAttribute("data-locked") === "true") {
        return;
      }
      if (groupEl) {
        this._lockOptionGroup(groupEl, clickedBtn || null);
      }

      var dwellMs = Math.max(0, Date.now() - this.lastNodeRenderedAt);
      var fromNode = this.currentNodeId;

      this._recordEvent({
        type: "button_click",
        nodeId: fromNode,
        label: opt.label,
        next: opt.next || null,
        action: opt.action || null,
        dwellMs: dwellMs
      });

      this._appendMessage("user", opt.label);
      this.transcript.push({
        role: "user",
        nodeId: fromNode,
        label: opt.label,
        ts: new Date().toISOString()
      });

      if (opt.action === "collect_lead") {
        this._openLeadForm();
        return;
      }

      if (opt.action === "restart_flow") {
        this.restartFlow();
        return;
      }

      if (opt.next && this.flows && this.flows.nodes[opt.next]) {
        this._startNode(opt.next, false);
      }
    }

    _openLeadForm() {
      this._recordEvent({ type: "lead_form_open", nodeId: this.currentNodeId });
      this.$formError.textContent = "";
      this.$leadForm.hidden = false;

      this._mountTurnstileIfConfigured();
      this._scrollToBottom();
      var nameInput = this.shadowRoot.getElementById("sit-lead-name");
      if (nameInput) nameInput.focus();
    }

    _cancelLeadForm() {
      this._recordEvent({ type: "lead_form_cancel", nodeId: this.currentNodeId });
      this.$leadForm.hidden = true;
      this.$formError.textContent = "";
      this._appendMessage("bot", "No problem — choose an option below whenever you're ready.");
      if (this.flows && this.currentNodeId && this.flows.nodes[this.currentNodeId]) {
        this._renderOptionsGroup(this.flows.nodes[this.currentNodeId].options || []);
      } else {
        this._renderOptionsGroup([{ label: "Request Quotation / Callback", action: "collect_lead" }]);
      }
    }

    _mountTurnstileIfConfigured() {
      var siteKey = this.getTurnstileSiteKey();
      if (!siteKey) return;

      if (!this.turnstileContainer) {
        this.turnstileContainer = document.createElement("div");
        this.turnstileContainer.setAttribute("slot", "turnstile");
        this.appendChild(this.turnstileContainer);
      }

      if (this.turnstileWidgetId !== null) return;

      var self = this;
      loadTurnstileApi()
        .then(function (tsApi) {
          if (!self.turnstileContainer || self.turnstileWidgetId !== null) return;
          self.turnstileWidgetId = tsApi.render(self.turnstileContainer, {
            sitekey: siteKey,
            theme: "light",
            size: "compact",
            callback: function (token) {
              self.turnstileToken = token || "";
            },
            "expired-callback": function () {
              self.turnstileToken = "";
            },
            "error-callback": function () {
              self.turnstileToken = "";
            }
          });
        })
        .catch(function (err) {
          self.$formError.textContent = "Security widget failed to load. Please refresh and try again.";
          console.warn("[SimpleiTechChat] Turnstile load error:", err);
        });
    }

    _sendWeb3FormsNotification(details) {
      var fd = new FormData();
      fd.append("access_key", WEB3FORMS_ACCESS_KEY);
      fd.append("from_name", "SimpleiTech Chatbot");
      fd.append("subject", "Consultation " + details.requestNumber + " | " + details.name);
      fd.append("replyto", details.email);
      fd.append("name", details.name);
      fd.append("email", details.email);
      fd.append("phone", details.phone);
      fd.append(
        "message",
        [
          "SIMPLEITECH | NEW CHATBOT QUOTATION REQUEST",
          "----------------------------------------",
          "Request / Quotation number: " + details.requestNumber,
          "Client: " + details.name,
          "Email: " + details.email,
          "Mobile: " + details.phone,
          "Services: " + details.services,
          "Estimated work: " + details.estimatedWork,
          "Illustrative estimate: " + details.estimate,
          "Chatbot journey: " + details.trail,
          "Page URL: " + (window.location.href || "/"),
          "Quotation PDF URL: " + (details.quotationPdfUrl || "Generated in Admin"),
          "Additional details: " + (details.notes || "None provided"),
          "Submitted at: " + formatIstNowString(),
          "----------------------------------------",
          "The estimate is illustrative only. Confirm final scope and pricing with the client before starting paid work."
        ].join("\n")
      );

      return fetch(WEB3FORMS_ACTION, {
        method: "POST",
        body: fd,
        headers: { Accept: "application/json" }
      })
        .then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (d) {
            return Boolean(r.ok && d && d.success);
          });
        })
        .catch(function () {
          return false;
        });
    }

    _submitLeadForm() {
      var self = this;
      if (this.isSubmitting) return;

      var name = String(this.shadowRoot.getElementById("sit-lead-name").value || "").trim();
      var email = String(this.shadowRoot.getElementById("sit-lead-email").value || "").trim();
      var phone = String(this.shadowRoot.getElementById("sit-lead-phone").value || "").trim();
      var workEl = this.shadowRoot.getElementById("sit-lead-work");
      var estimatedWork = workEl ? String(workEl.value || "Not sure yet").trim() : "Not sure yet";
      var notes = String(this.shadowRoot.getElementById("sit-lead-notes").value || "").trim();

      if (name.length < 2) {
        this.$formError.textContent = "Please enter your name (at least 2 characters).";
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        this.$formError.textContent = "Please enter a valid email address.";
        return;
      }
      var phoneDigits = phone.replace(/\D/g, "");
      if (phoneDigits.length < 7 || phoneDigits.length > 16) {
        this.$formError.textContent = "Please enter a valid mobile/WhatsApp number with country code (e.g. +91 98765 43210).";
        return;
      }
      if (this.getTurnstileSiteKey() && !this.turnstileToken) {
        this.$formError.textContent = "Please complete the verification check above.";
        return;
      }

      this.$formError.textContent = "";
      this.isSubmitting = true;
      this.$submitBtn.disabled = true;
      this.$submitBtn.textContent = "Generating Quote & Sending...";

      this._recordEvent({ type: "lead_submit_attempt", nodeId: this.currentNodeId });

      var summary = deriveJourneySummary(this.events);
      var apiBase = this.getApiBase();
      var leadEntry = {
        role: "lead",
        name: name,
        email: email,
        phone: phone,
        estimatedWork: estimatedWork,
        notes: notes,
        ts: new Date().toISOString()
      };

      var payload = {
        sessionId: this.sessionId,
        startedAt: this.startedAt,
        pageUrl: window.location.href,
        referrer: document.referrer || "",
        events: this.events.slice(0, 100),
        transcript: this.transcript.concat([leadEntry]).slice(0, 100),
        lead: {
          name: name,
          email: email,
          phone: phone,
          estimatedWork: estimatedWork,
          notes: notes,
          services: summary.services,
          estimate: summary.estimate
        },
        turnstileToken: this.turnstileToken || undefined
      };

      fetch(apiBase + "/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload)
      })
        .then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (data) {
            return { ok: res.ok, status: res.status, data: data };
          });
        })
        .then(function (result) {
          if (result.ok && result.data && result.data.ok) {
            return result.data;
          }
          // Fallback cleanly to /requests ONLY if /api/lead route is 404 (e.g. un-deployed edge)
          if (result.status === 404) {
            return fetch(apiBase + "/requests", {
              method: "POST",
              headers: { "Content-Type": "application/json", Accept: "application/json" },
              body: JSON.stringify({
                client_name: name,
                email: email,
                phone_number: phone,
                services: summary.services,
                estimated_work_days: estimatedWork,
                illustrative_estimate: summary.estimate,
                consultation_date_time: "Requested via Chatbot",
                notes: notes || ("Chatbot session: " + self.sessionId)
              })
            }).then(function (reqRes) {
              return reqRes.json().catch(function () { return {}; }).then(function (reqData) {
                if (!reqRes.ok || !reqData.request_number) {
                  throw new Error(reqData.error || "Could not create quotation request.");
                }
                return {
                  ok: true,
                  leadId: null,
                  request_number: reqData.request_number,
                  created_at: reqData.created_at,
                  quotation_pdf_url: reqData.quotation_pdf_url || (apiBase + "/requests/" + encodeURIComponent(reqData.request_number) + "/quotation.pdf"),
                  request: reqData.request
                };
              });
            });
          }
          throw new Error((result.data && result.data.error) || ("Submission failed (" + result.status + ")"));
        })
        .then(function (saved) {
          var reqNum = saved.request_number || "";
          var reqRecord = saved.request || {
            request_number: reqNum,
            client_name: name,
            email: email,
            phone_number: phone,
            services: summary.services,
            estimated_work_days: estimatedWork,
            illustrative_estimate: summary.estimate,
            consultation_date_time: "Requested via Chatbot",
            notes: notes,
            created_at: saved.created_at || new Date().toISOString().replace("T", " ").slice(0, 19)
          };
          var pdfUrl = saved.quotation_pdf_url || (reqNum ? (apiBase + "/requests/" + encodeURIComponent(reqNum) + "/quotation.pdf") : "");

          return self._sendWeb3FormsNotification({
            requestNumber: reqNum,
            name: name,
            email: email,
            phone: phone,
            services: reqRecord.services || summary.services,
            estimatedWork: reqRecord.estimated_work_days || estimatedWork,
            estimate: reqRecord.illustrative_estimate || summary.estimate,
            trail: summary.trail,
            notes: notes,
            quotationPdfUrl: pdfUrl
          }).then(function (emailSent) {
            self.submitted = true;
            self.transcript.push(leadEntry);
            self._recordEvent({
              type: "lead_submit_success",
              leadId: saved.leadId || null,
              requestNumber: reqNum,
              emailSent: emailSent
            });
            self.flushedSignature = self.computePayloadSignature();

            self.$leadForm.reset();
            self.turnstileToken = "";
            self.$leadForm.hidden = true;
            self._appendLeadSuccess(reqNum, reqRecord, pdfUrl, emailSent);
          });
        })
        .catch(function (err) {
          self._recordEvent({ type: "lead_submit_error", error: err.message || "unknown" });
          self.$formError.textContent = err.message || "Could not send request. Please try again.";
          if (self.turnstileWidgetId !== null && window.turnstile && typeof window.turnstile.reset === "function") {
            window.turnstile.reset(self.turnstileWidgetId);
            self.turnstileToken = "";
          }
        })
        .finally(function () {
          self.isSubmitting = false;
          self.$submitBtn.disabled = false;
          self.$submitBtn.textContent = "Get Quotation & Send";
        });
    }

    _appendLeadSuccess(requestNumber, reqRecord, pdfUrl, emailSent) {
      var self = this;
      var card = document.createElement("div");
      card.className = "quote-confirm-card";

      var eyebrow = document.createElement("p");
      eyebrow.className = "quote-confirm-eyebrow";
      eyebrow.textContent = "Quotation Request Confirmed";

      var idEl = document.createElement("p");
      idEl.className = "quote-confirm-id";
      idEl.textContent = "Request Number: " + (requestNumber || "Recorded");

      var meta = document.createElement("p");
      meta.className = "quote-confirm-meta";
      meta.textContent =
        "Services: " + (reqRecord.services || "IT Consulting") +
        " | Estimate: " + (reqRecord.illustrative_estimate || "Custom Quote Pending") +
        (emailSent
          ? " — Email notification sent to SimpleiTech."
          : " — Request saved cleanly. Email sales@simpleitech.com with this ID if needed.");

      var actions = document.createElement("div");
      actions.className = "quote-confirm-actions";

      if (requestNumber) {
        var pdfBtn = document.createElement("button");
        pdfBtn.type = "button";
        pdfBtn.className = "conf-action-btn";
        pdfBtn.textContent = "Download Quotation PDF";
        pdfBtn.addEventListener("click", function () {
          if (window.SimpleiTechQuotationPdf && typeof window.SimpleiTechQuotationPdf.downloadQuotationPdf === "function") {
            window.SimpleiTechQuotationPdf.downloadQuotationPdf(reqRecord);
          } else if (pdfUrl) {
            window.open(pdfUrl, "_blank", "noopener");
          }
        });
        actions.appendChild(pdfBtn);

        var copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "conf-action-btn is-secondary";
        copyBtn.textContent = "Copy Quotation ID";
        copyBtn.addEventListener("click", function () {
          if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
            navigator.clipboard.writeText(requestNumber).then(function () {
              copyBtn.textContent = "Copied!";
              setTimeout(function () { copyBtn.textContent = "Copy Quotation ID"; }, 1800);
            }).catch(function () {});
          }
        });
        actions.appendChild(copyBtn);
      }

      card.appendChild(eyebrow);
      card.appendChild(idEl);
      card.appendChild(meta);
      if (actions.children.length) card.appendChild(actions);

      this.$messages.appendChild(card);
      this._renderOptionsGroup([{ label: "Start New Inquiry", action: "restart_flow" }]);
      this._scrollToBottom();
    }

    _handleExitFlush(reason) {
      this.flushSession(reason);
    }

    flushSession(reason) {
      if (this.events.length === 0 || this.submitted) return false;
      var sig = this.computePayloadSignature();
      if (sig === this.flushedSignature) return false;

      var payloadStr = JSON.stringify({
        sessionId: this.sessionId,
        startedAt: this.startedAt,
        endedAt: new Date().toISOString(),
        flushReason: reason || "manual",
        pageUrl: window.location.href,
        referrer: document.referrer || "",
        events: this.events.slice(0, 100),
        transcript: this.transcript.slice(0, 100)
      });

      this.flushedSignature = sig;
      var endpoint = this.getApiBase() + "/api/session";

      if (
        (reason === "pagehide" || reason === "visibility_hidden") &&
        typeof navigator !== "undefined" &&
        typeof navigator.sendBeacon === "function"
      ) {
        try {
          var blob = new Blob([payloadStr], { type: "application/json" });
          if (navigator.sendBeacon(endpoint, blob)) {
            return true;
          }
        } catch (_) {}
      }

      if (typeof fetch === "function") {
        fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payloadStr,
          keepalive: true
        }).catch(function () {});
        return true;
      }

      return false;
    }
  }

  if (typeof customElements !== "undefined" && !customElements.get("simpleitech-chat")) {
    customElements.define("simpleitech-chat", SimpleiTechChatElement);
  }
})();
