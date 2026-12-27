(() => {
  const script = document.currentScript;
  const API = (script?.dataset?.api || "").replace(/\/+$/, "");
  if (!API) return;

  const LOGO =
    script?.dataset?.logo ||
    "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEh6aGz_peSZyaWQNeWpo44DnxdibHIftr34e7Buz8WiEcxZaEoVBo7fjWGELzBO-K8-vbs6c3AHoEbKBmcFmRzgIMjvw-IiciKhojBZVSO7U5YVsq9uP0NPS6n09VxsW6OYjPSh4XQE7cWknBWNNRwF_u9LZahcER6CDKWSb5H0DsI3XfUEaB9eQVLYH7E/s1600/20240213_134834.png";
  const BRAND = script?.dataset?.brand || "Tech Ankur";
  const FALLBACK_COLOR = "#a6d571";

  const BOT_SVG = `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/><line x1="8" y1="16" x2="8.01" y2="16"/><line x1="16" y1="16" x2="16.01" y2="16"/></svg>`;
  const CLOSE_SVG = `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;

  const history = [];

  const style = document.createElement("style");
  style.textContent = `
    :root { --ta-accent: ${FALLBACK_COLOR}; }

    #ta-cb-btn {
      position: fixed; right: 18px; bottom: 18px; width: 56px; height: 56px;
      border-radius: 50%; border: 0; padding: 0;
      background: var(--ta-accent); color: #111;
      cursor: pointer; z-index: 99999; display: flex;
      align-items: center; justify-content: center;
      box-shadow: 0 8px 24px rgba(0,0,0,.22);
      transition: transform .2s ease, background .25s ease;
    }
    #ta-cb-btn:hover { transform: scale(1.06); }

    #ta-cb-box {
      position: fixed; right: 18px; bottom: 84px; width: 330px; max-width: calc(100vw - 32px);
      height: 440px; max-height: calc(100vh - 110px); border-radius: 16px;
      background: #ffffff; color: #111827; box-shadow: 0 16px 40px rgba(0,0,0,.24);
      display: none; flex-direction: column; overflow: hidden; z-index: 99999;
      font-family: system-ui, -apple-system, sans-serif; border: 1px solid rgba(0,0,0,.08);
      transition: background .25s ease, color .25s ease;
    }
    #ta-cb-box.ta-dark {
      background: #1a1b1f; color: #f3f4f6; border-color: rgba(255,255,255,.12);
    }

    #ta-cb-head {
      background: var(--ta-accent); color: #111; padding: 10px 12px;
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      transition: background .25s ease;
    }
    .ta-head-l { display: flex; align-items: center; gap: 9px; }
    .ta-head-l img {
      width: 36px; height: 36px; border-radius: 50%; object-fit: cover;
      border: 2px solid rgba(0,0,0,.15); background: #fff;
    }
    .ta-head-title { font-size: 14px; font-weight: 700; line-height: 1.15; }
    .ta-head-sub { font-size: 11px; opacity: .85; }

    #ta-cb-msgs {
      flex: 1; overflow-y: auto; padding: 12px; display: flex;
      flex-direction: column; gap: 10px; font-size: 13px; line-height: 1.5;
    }
    .ta-row { display: flex; align-items: flex-end; gap: 7px; max-width: 88%; }
    .ta-row.bot { align-self: flex-start; }
    .ta-row.user { align-self: flex-end; justify-content: flex-end; }
    .ta-ava {
      width: 24px; height: 24px; border-radius: 50%; object-fit: cover; flex-shrink: 0;
      border: 1.5px solid var(--ta-accent);
    }
    .ta-bubble {
      padding: 8px 11px; border-radius: 12px; white-space: pre-wrap; word-wrap: break-word;
    }
    .ta-bubble strong {
      font-weight: 700;
      border-bottom: 1.5px solid var(--ta-accent);
      padding-bottom: 0.5px;
    }
    .ta-row.bot .ta-bubble {
      background: #f3f4f6; color: #111827; border-bottom-left-radius: 3px;
    }
    #ta-cb-box.ta-dark .ta-row.bot .ta-bubble {
      background: #27282e; color: #f3f4f6;
    }
    .ta-row.user .ta-bubble {
      background: var(--ta-accent); color: #111; border-bottom-right-radius: 3px; font-weight: 500;
    }

    #ta-cb-form {
      display: flex; align-items: center; gap: 6px; padding: 8px 10px;
      border-top: 1px solid rgba(0,0,0,.08);
    }
    #ta-cb-box.ta-dark #ta-cb-form { border-top-color: rgba(255,255,255,.1); }
    #ta-cb-in {
      flex: 1; min-width: 0; border: 1px solid rgba(0,0,0,.15); border-radius: 20px;
      padding: 8px 12px; font-size: 13px; outline: none; background: transparent; color: inherit;
    }
    #ta-cb-box.ta-dark #ta-cb-in { border-color: rgba(255,255,255,.2); }
    #ta-cb-send {
      border: 0; background: var(--ta-accent); color: #111; font-weight: 700;
      padding: 8px 14px; border-radius: 20px; cursor: pointer; font-size: 13px; flex-shrink: 0;
    }
  `;
  document.head.appendChild(style);

  const btn = document.createElement("button");
  btn.id = "ta-cb-btn";
  btn.title = `Chat with ${BRAND}`;
  btn.innerHTML = BOT_SVG;

  const box = document.createElement("div");
  box.id = "ta-cb-box";
  box.innerHTML = `
    <div id="ta-cb-head">
      <div class="ta-head-l">
        <img src="${LOGO}" alt="${BRAND}" />
        <div>
          <div class="ta-head-title">${BRAND}</div>
          <div class="ta-head-sub">Online • Instant Reply</div>
        </div>
      </div>
    </div>
    <div id="ta-cb-msgs"></div>
    <form id="ta-cb-form">
      <input id="ta-cb-in" placeholder="Apna sawaal likho..." autocomplete="off" required />
      <button id="ta-cb-send" type="submit">Send</button>
    </form>
  `;

  document.body.append(btn, box);

  const msgs = box.querySelector("#ta-cb-msgs");
  const input = box.querySelector("#ta-cb-in");

  // --- Plus UI Theme Color & Dark Mode Auto-Sync ---
  const syncTheme = () => {
    const html = document.documentElement;
    const body = document.body;

    // 1. Dark Mode detect (Plus UI uses drK class, plus common dark flags)
    const isDark =
      html.classList.contains("drK") ||
      body.classList.contains("drK") ||
      html.classList.contains("dark") ||
      body.classList.contains("dark") ||
      html.getAttribute("data-theme") === "dark" ||
      body.getAttribute("data-theme") === "dark";
    box.classList.toggle("ta-dark", isDark);

    // 2. Theme Color detect from Plus UI CSS variables
    const cs = getComputedStyle(html);
    const bcs = getComputedStyle(body);
    const candidates = ["--linkC", "--themeC", "--accent", "--mainC", "--primary"];
    let found = "";
    for (const v of candidates) {
      const val = (cs.getPropertyValue(v) || bcs.getPropertyValue(v) || "").trim();
      if (val && val !== "none" && val !== "transparent") {
        found = val;
        break;
      }
    }
    if (found) {
      document.documentElement.style.setProperty("--ta-accent", found);
    }
  };

  syncTheme();
  const obs = new MutationObserver(syncTheme);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
  obs.observe(document.body, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
  setInterval(syncTheme, 1500);

  // Safe Markdown **bold** parser (XSS-safe)
  const formatText = (bubble, rawText) => {
    bubble.textContent = "";
    const text = String(rawText || "");
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    parts.forEach((p) => {
      if (p.startsWith("**") && p.endsWith("**") && p.length > 4) {
        const strong = document.createElement("strong");
        strong.textContent = p.slice(2, -2);
        bubble.appendChild(strong);
      } else {
        bubble.appendChild(document.createTextNode(p));
      }
    });
  };

  const addMsg = (text, who) => {
    const row = document.createElement("div");
    row.className = `ta-row ${who}`;
    if (who === "bot") {
      row.innerHTML = `<img class="ta-ava" src="${LOGO}" alt="" /><div class="ta-bubble"></div>`;
    } else {
      row.innerHTML = `<div class="ta-bubble"></div>`;
    }
    const bubble = row.querySelector(".ta-bubble");
    formatText(bubble, text);
    msgs.appendChild(row);
    msgs.scrollTop = msgs.scrollHeight;
    return bubble;
  };

  const welcome = () => {
    if (msgs.children.length === 0) {
      addMsg(
        `Welcome! Main **${BRAND}** ka assistant hoon. Batao, aaj kis cheez mein madad karun?`,
        "bot"
      );
    }
  };

  btn.onclick = () => {
    const open = box.style.display === "flex";
    box.style.display = open ? "none" : "flex";
    btn.innerHTML = open ? BOT_SVG : CLOSE_SVG;
    if (!open) {
      syncTheme();
      welcome();
      input.focus();
    }
  };

  box.querySelector("#ta-cb-form").onsubmit = async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = "";

    addMsg(text, "user");
    history.push({ role: "user", text });
    const typing = addMsg("Typing...", "bot");

    try {
      const r = await fetch(`${API}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history, site: location.hostname }),
      });
      const data = await r.json();
      const reply = data.ok ? data.reply : "Abhi reply nahi aa paaya, dubara try karo.";
      formatText(typing, reply);
      if (data.ok) history.push({ role: "assistant", text: reply });
    } catch {
      formatText(typing, "Network error, thodi der baad try karo.");
    }
  };
})();
