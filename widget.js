(() => {
  const script = document.currentScript;
  const API = (script?.dataset?.api || "").replace(/\/+$/, "");
  if (!API) return;

  const LOGO =
    script?.dataset?.logo ||
    "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEh6aGz_peSZyaWQNeWpo44DnxdibHIftr34e7Buz8WiEcxZaEoVBo7fjWGELzBO-K8-vbs6c3AHoEbKBmcFmRzgIMjvw-IiciKhojBZVSO7U5YVsq9uP0NPS6n09VxsW6OYjPSh4XQE7cWknBWNNRwF_u9LZahcER6CDKWSb5H0DsI3XfUEaB9eQVLYH7E/s1600/20240213_134834.png";
  const BRAND = script?.dataset?.brand || "Tech Ankur";
  const COLORS = ["#a6d571", "#3b82f6", "#a855f7", "#f97316"];

  const savedColor = localStorage.getItem("ta_cb_color") || "#a6d571";
  const savedDark = localStorage.getItem("ta_cb_dark") === "1";

  const history = [];
  let chatEnded = false;

  const style = document.createElement("style");
  style.textContent = `
    :root { --ta-accent: ${savedColor}; }
    #ta-cb-btn {
      position: fixed; right: 18px; bottom: 18px; width: 58px; height: 58px;
      border-radius: 50%; border: 3px solid var(--ta-accent); padding: 0;
      background: #111; cursor: pointer; z-index: 99999; overflow: hidden;
      box-shadow: 0 8px 24px rgba(0,0,0,.22); transition: transform .2s ease;
    }
    #ta-cb-btn:hover { transform: scale(1.06); }
    #ta-cb-btn img { width: 100%; height: 100%; object-fit: cover; display: block; }

    #ta-cb-box {
      position: fixed; right: 18px; bottom: 86px; width: 330px; max-width: calc(100vw - 32px);
      height: 440px; max-height: calc(100vh - 110px); border-radius: 16px;
      background: #ffffff; color: #111827; box-shadow: 0 16px 40px rgba(0,0,0,.24);
      display: none; flex-direction: column; overflow: hidden; z-index: 99999;
      font-family: system-ui, -apple-system, sans-serif; border: 1px solid rgba(0,0,0,.08);
    }
    #ta-cb-box.ta-dark {
      background: #111827; color: #f3f4f6; border-color: rgba(255,255,255,.12);
    }

    #ta-cb-head {
      background: var(--ta-accent); color: #111; padding: 10px 12px;
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
    }
    .ta-head-l { display: flex; align-items: center; gap: 9px; }
    .ta-head-l img {
      width: 34px; height: 34px; border-radius: 50%; object-fit: cover;
      border: 2px solid rgba(0,0,0,.15); background: #fff;
    }
    .ta-head-title { font-size: 14px; font-weight: 700; line-height: 1.1; }
    .ta-head-sub { font-size: 11px; opacity: .82; }

    .ta-head-r { display: flex; align-items: center; gap: 6px; }
    .ta-icon-btn {
      border: 0; background: rgba(0,0,0,.12); color: #111; width: 28px; height: 28px;
      border-radius: 50%; cursor: pointer; font-size: 13px; display: flex;
      align-items: center; justify-content: center;
    }
    .ta-icon-btn:hover { background: rgba(0,0,0,.2); }

    #ta-cb-colors {
      display: flex; align-items: center; justify-content: space-between;
      padding: 6px 12px; font-size: 11px; border-bottom: 1px solid rgba(0,0,0,.07);
      background: rgba(0,0,0,.02);
    }
    #ta-cb-box.ta-dark #ta-cb-colors {
      border-bottom-color: rgba(255,255,255,.08); background: rgba(255,255,255,.03);
    }
    .ta-dots { display: flex; gap: 6px; }
    .ta-dot {
      width: 14px; height: 14px; border-radius: 50%; border: 2px solid transparent;
      cursor: pointer; padding: 0;
    }
    .ta-dot.active { border-color: #111; transform: scale(1.1); }
    #ta-cb-box.ta-dark .ta-dot.active { border-color: #fff; }

    #ta-cb-msgs {
      flex: 1; overflow-y: auto; padding: 12px; display: flex;
      flex-direction: column; gap: 10px; font-size: 13px; line-height: 1.45;
    }
    .ta-row { display: flex; align-items: flex-end; gap: 7px; max-width: 88%; }
    .ta-row.bot { align-self: flex-start; }
    .ta-row.user { align-self: flex-end; justify-content: flex-end; }
    .ta-ava {
      width: 24px; height: 24px; border-radius: 50%; object-fit: cover; flex-shrink: 0;
      border: 1px solid var(--ta-accent);
    }
    .ta-bubble {
      padding: 8px 11px; border-radius: 12px; white-space: pre-wrap; word-wrap: break-word;
    }
    .ta-row.bot .ta-bubble { background: #f3f4f6; color: #111827; border-bottom-left-radius: 3px; }
    #ta-cb-box.ta-dark .ta-row.bot .ta-bubble { background: #1f2937; color: #f3f4f6; }
    .ta-row.user .ta-bubble {
      background: var(--ta-accent); color: #111; border-bottom-right-radius: 3px; font-weight: 500;
    }

    #ta-cb-form {
      display: flex; align-items: center; gap: 6px; padding: 8px 10px;
      border-top: 1px solid rgba(0,0,0,.08);
    }
    #ta-cb-box.ta-dark #ta-cb-form { border-top-color: rgba(255,255,255,.1); }
    #ta-cb-in {
      flex: 1; border: 1px solid rgba(0,0,0,.15); border-radius: 20px;
      padding: 8px 12px; font-size: 13px; outline: none; background: transparent; color: inherit;
    }
    #ta-cb-box.ta-dark #ta-cb-in { border-color: rgba(255,255,255,.2); }
    #ta-cb-send {
      border: 0; background: var(--ta-accent); color: #111; font-weight: 700;
      padding: 8px 14px; border-radius: 20px; cursor: pointer; font-size: 13px;
    }
  `;
  document.head.appendChild(style);

  const btn = document.createElement("button");
  btn.id = "ta-cb-btn";
  btn.title = `Chat with ${BRAND}`;
  btn.innerHTML = `<img src="${LOGO}" alt="${BRAND}" />`;

  const box = document.createElement("div");
  box.id = "ta-cb-box";
  if (savedDark) box.classList.add("ta-dark");

  box.innerHTML = `
    <div id="ta-cb-head">
      <div class="ta-head-l">
        <img src="${LOGO}" alt="${BRAND}" />
        <div>
          <div class="ta-head-title">${BRAND}</div>
          <div class="ta-head-sub">Online • Instant Reply</div>
        </div>
      </div>
      <div class="ta-head-r">
        <button class="ta-icon-btn" id="ta-cb-dark" title="Dark Mode">${savedDark ? "☀️" : "🌙"}</button>
        <button class="ta-icon-btn" id="ta-cb-end" title="End Chat">✓</button>
        <button class="ta-icon-btn" id="ta-cb-close" title="Close">✕</button>
      </div>
    </div>
    <div id="ta-cb-colors">
      <span>Theme color</span>
      <div class="ta-dots">
        ${COLORS.map(
          (c) => `<button class="ta-dot ${c === savedColor ? "active" : ""}" data-color="${c}" style="background:${c}"></button>`
        ).join("")}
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

  const addMsg = (text, who) => {
    const row = document.createElement("div");
    row.className = `ta-row ${who}`;
    if (who === "bot") {
      row.innerHTML = `<img class="ta-ava" src="${LOGO}" alt="" /><div class="ta-bubble"></div>`;
    } else {
      row.innerHTML = `<div class="ta-bubble"></div>`;
    }
    row.querySelector(".ta-bubble").textContent = text;
    msgs.appendChild(row);
    msgs.scrollTop = msgs.scrollHeight;
    return row.querySelector(".ta-bubble");
  };

  const welcome = () => {
    if (msgs.children.length === 0) {
      addMsg(
        `Welcome! Main ${BRAND} ka assistant hoon. Batao, aaj kis cheez mein madad karun?`,
        "bot"
      );
    }
  };

  btn.onclick = () => {
    const open = box.style.display === "flex";
    box.style.display = open ? "none" : "flex";
    if (!open) {
      welcome();
      input.focus();
    }
  };

  box.querySelector("#ta-cb-close").onclick = () => {
    box.style.display = "none";
  };

  box.querySelector("#ta-cb-dark").onclick = (e) => {
    const isDark = box.classList.toggle("ta-dark");
    e.currentTarget.textContent = isDark ? "☀️" : "🌙";
    localStorage.setItem("ta_cb_dark", isDark ? "1" : "0");
  };

  box.querySelectorAll(".ta-dot").forEach((dot) => {
    dot.onclick = () => {
      const c = dot.dataset.color;
      document.documentElement.style.setProperty("--ta-accent", c);
      localStorage.setItem("ta_cb_color", c);
      box.querySelectorAll(".ta-dot").forEach((d) => d.classList.remove("active"));
      dot.classList.add("active");
    };
  });

  box.querySelector("#ta-cb-end").onclick = () => {
    if (chatEnded) return;
    chatEnded = true;
    addMsg(
      `Thank you ${BRAND} se baat karne ke liye! Agar dobara koi help chahiye toh yahin se message kar dena.`,
      "bot"
    );
    input.placeholder = "Nayi chat shuru karne ke liye message likho...";
    history.length = 0;
  };

  box.querySelector("#ta-cb-form").onsubmit = async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = "";
    chatEnded = false;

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
      typing.textContent = reply;
      if (data.ok) history.push({ role: "assistant", text: reply });
    } catch {
      typing.textContent = "Network error, thodi der baad try karo.";
    }
  };
})();
