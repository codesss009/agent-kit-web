const STAGES = {
  export: {
    status: "Step 1 · Batch export from Music.app",
    lines: [
      { cls: "term-cmd", text: "$ python3 music_agent.py export" },
      { cls: "term-muted", text: "Reading local Apple Music library via JXA..." },
      { cls: "term-ok", text: "✓ Exported 142 favorited tracks in 0.42s" },
      { cls: "term-muted", text: "Sample:" },
      { cls: "", text: '  { "track_id": "T1", "name": "Rave Signal", "artist": "Charlotte de Witte" }' },
    ],
  },
  classify: {
    status: "Step 2 · Taste-aligned classification + SQLite cache",
    lines: [
      { cls: "term-cmd", text: "$ python3 music_agent.py next --chunk-size 30" },
      { cls: "term-ok", text: "✓ 118 tracks matched in local SQLite cache" },
      { cls: "term-muted", text: "Resolving 24 new tracks against your labels.json taxonomy..." },
      { cls: "term-ok", text: "✓ 24 classifications written to assignments.json" },
      { cls: "", text: '  "T1" → "Hard Techno" (confidence: high)' },
    ],
  },
  validate: {
    status: "Step 3 · Verify against your canonical labels",
    lines: [
      { cls: "term-cmd", text: "$ python3 music_agent.py validate --strict" },
      { cls: "term-muted", text: "Checking track IDs and canonical subgenre names..." },
      { cls: "term-ok", text: "✓ 142/142 track IDs verified" },
      { cls: "term-ok", text: "✓ 0 off-taxonomy labels" },
      { cls: "term-muted", text: "Ready to preview changes." },
    ],
  },
  apply: {
    status: "Step 4 · Dry-run preview before touching Music.app",
    lines: [
      { cls: "term-cmd", text: "$ python3 music_agent.py apply --dry-run" },
      { cls: "term-warn", text: "=== DRY RUN (no changes written to Music.app) ===" },
      { cls: "", text: "  playlists_planned : 14 additive-only playlists" },
      { cls: "", text: "  backup_snapshot   : backup_grouping.json" },
      { cls: "term-ok", text: "✓ PreToolUse hook active: .delete calls blocked" },
    ],
  },
};

const MUSIC_GALLERY = {
  workflow: {
    media: {
      src: "assets/music-result-demo.png",
      alt: "Apple Music library organized by music-agent with subgenre playlists and Grouping tags",
    },
    columns: [
      {
        title: "Vectorized JXA export",
        body: "Pulls favourited tracks from Music.app in one batch without slow per-track chat tool loops.",
      },
      {
        title: "SQLite artist & release cache",
        body: "Stores normalized artist/release lookups in cache.db so re-runs only resolve uncached tracks.",
      },
      {
        title: "Additive playlist sync",
        body: "Writes Grouping tags and creates or updates top-level subgenre playlists without deleting anything.",
      },
    ],
  },
  safety: {
    code: `# .agent/hooks/guard_osascript.py\nif ".delete" in command:\n    block("Destructive Music.app operations are disabled")\n\n# Always preview exact diff before writing\n$ python3 music_agent.py validate --strict\n$ python3 music_agent.py apply --dry-run`,
    columns: [
      {
        title: "Strict vocabulary gate",
        body: "validate.py --strict rejects unknown track IDs or off-taxonomy labels before apply runs.",
      },
      {
        title: "Automatic snapshots",
        body: "Existing Grouping tags are backed up to backup_grouping.json alongside an apply_log.json audit trail.",
      },
      {
        title: "PreToolUse write guard",
        body: "guard_osascript.py inspects every shell command and blocks any osascript call containing .delete.",
      },
    ],
  },
  template: {
    code: `templates/agent-template/\n├── .agent/agents/template-agent/agent.json\n├── AGENTS.md\n├── README.md\n└── tests/test_smoke.py`,
    columns: [
      {
        title: "Self-contained layout",
        body: "Copy templates/agent-template/ into agents/<new-agent>/ with its own AGENTS.md and scripts.",
      },
      {
        title: "Auto-discovered CI",
        body: "GitHub Actions automatically discovers and runs tests across every agents/*/tests/ directory.",
      },
      {
        title: "Companion utilities",
        body: "Native macOS helpers like utilities/token-bar/ live alongside agents under one shared repo.",
      },
    ],
  },
};

const TOKENBAR_CODE_PANES = {
  architecture: `# Read-only local data sources (0 LLM tokens)\n~/.gemini/antigravity-cli/conversations/*.db   # steps.metadata + gen_metadata protobuf\n~/.local/share/opencode/opencode.db            # session_message (type = 'assistant')\n$ agy usage --json                             # 5-Hour & Weekly quota buckets\n\nutilities/token-bar/src/\n├── Models.h / Models.m                 # Formatting & cacheHitRatio\n├── ProtobufWire.h / ProtobufWire.m     # Zero-dependency protobuf wire reader\n├── Collectors.h / Collectors.m         # Read-only SQLite (?immutable=1) + agy usage\n├── PopoverViewController.h / .m        # AppKit NSVisualEffectView popover\n└── main.m                              # NSStatusBar + 300s timers`,
  install: `$ cd agent-kit/utilities/token-bar\n$ ./scripts/build_app.sh\n$ open dist/TokenBar.app\n\n# Optional: install into ~/Applications\n$ cp -R dist/TokenBar.app ~/Applications/\n\n# Run native unit tests\n$ clang -O2 -Wall -Wextra -Wno-unused-parameter -fobjc-arc -mmacosx-version-min=14.0 \\\n  -framework Foundation -lsqlite3 \\\n  src/Models.m src/ProtobufWire.m src/Collectors.m tests/TokenBarTests.m \\\n  -o /tmp/TokenBarTests && /tmp/TokenBarTests && rm /tmp/TokenBarTests`,
};

const QUICKSTART_ITEMS = {
  "music-agent": {
    label: "Terminal · agents/music-agent",
    copy: "git clone https://github.com/codesss009/agent-kit.git\ncd agent-kit/agents/music-agent\nagy",
    html: `<span class="c-dim">$</span> git clone https://github.com/codesss009/agent-kit.git\n<span class="c-dim">$</span> cd agent-kit/agents/music-agent\n<span class="c-dim">$</span> agy   <span class="c-dim"># or opencode</span>\n<span class="c-accent">&gt;</span> run the pipeline`,
  },
  "token-bar": {
    label: "Terminal · utilities/token-bar",
    copy: "git clone https://github.com/codesss009/agent-kit.git\ncd agent-kit/utilities/token-bar\n./scripts/build_app.sh && open dist/TokenBar.app",
    html: `<span class="c-dim">$</span> git clone https://github.com/codesss009/agent-kit.git\n<span class="c-dim">$</span> cd agent-kit/utilities/token-bar\n<span class="c-dim">$</span> ./scripts/build_app.sh\n<span class="c-accent">$</span> open dist/TokenBar.app`,
  },
  tests: {
    label: "Terminal · Run all agent tests",
    copy: "for dir in agents/*/; do [ -d \"${dir}tests\" ] && (cd \"$dir\" && python3 -m unittest discover -s tests -v); done",
    html: `<span class="c-dim">$</span> for dir in agents/*/; do\n    [ -d "\${dir}tests" ] &amp;&amp; (cd "$dir" &amp;&amp; python3 -m unittest discover -s tests -v)\n  done`,
  },
};

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// Hero Panoramic Stage Switcher + Terminal
const terminalOutput = document.getElementById("terminalOutput");
const terminalStatusText = document.getElementById("terminalStatusText");
const heroFootNote = document.getElementById("heroFootNote");
const tabButtons = document.querySelectorAll(".tab-btn");
const replayBtn = document.getElementById("replayPipeline");
const heroSwitchBtns = document.querySelectorAll("[data-hero-project]");
const heroMusicPane = document.getElementById("heroMusicPane");
const heroTokenBarPane = document.getElementById("heroTokenBarPane");
let replayTimers = [];

function clearAutoPlay() {
  replayTimers.forEach(clearTimeout);
  replayTimers = [];
}

function renderStage(stageKey) {
  const stage = STAGES[stageKey];
  if (!stage || !terminalOutput || !terminalStatusText) return;

  tabButtons.forEach((btn) => {
    const active = btn.dataset.stage === stageKey;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", String(active));
  });

  terminalStatusText.textContent = stage.status;
  terminalOutput.innerHTML = stage.lines
    .map((line) => `<span class="term-line ${line.cls}">${escapeHtml(line.text)}</span>`)
    .join("");
}

function setHeroProject(project) {
  if (!heroMusicPane || !heroTokenBarPane) return;
  const isMusic = project === "music-agent";
  heroMusicPane.hidden = !isMusic;
  heroTokenBarPane.hidden = isMusic;
  if (replayBtn) replayBtn.hidden = !isMusic;

  heroSwitchBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.heroProject === project);
  });

  if (terminalStatusText) {
    terminalStatusText.textContent = isMusic
      ? STAGES.export.status
      : "macOS 14+ · Read-only SQLite + agy usage --json";
  }
  if (heroFootNote) {
    heroFootNote.textContent = isMusic
      ? "PreToolUse: .delete blocked"
      : "0 LLM tokens · ~160 KB Cocoa app";
  }
}

function playSequence() {
  clearAutoPlay();
  setHeroProject("music-agent");
  ["export", "classify", "validate", "apply"].forEach((key, idx) => {
    replayTimers.push(setTimeout(() => renderStage(key), idx * 1400));
  });
}

heroSwitchBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    clearAutoPlay();
    setHeroProject(btn.dataset.heroProject);
  });
});

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    clearAutoPlay();
    renderStage(btn.dataset.stage);
  });
});

if (replayBtn) {
  replayBtn.addEventListener("click", playSequence);
}

// Live feed for music-agent media preview
const LIVE_EVENTS = [
  "Syncing → Rave Signal · Hard Techno ✓",
  "Syncing → Stick Season · Folk-Pop ✓",
  "Caching → 118 tracks hit SQLite ✓",
  "Playlist → +14 subgenre playlists ready ✓",
];
let liveFeedTimer = null;
let liveFeedIdx = 0;

function stopLiveFeed() {
  if (liveFeedTimer) {
    clearInterval(liveFeedTimer);
    liveFeedTimer = null;
  }
}

function startLiveFeed() {
  stopLiveFeed();
  const el = document.getElementById("liveFeedText");
  if (!el) return;
  liveFeedTimer = setInterval(() => {
    liveFeedIdx = (liveFeedIdx + 1) % LIVE_EVENTS.length;
    el.classList.add("feed-swap");
    setTimeout(() => {
      el.textContent = LIVE_EVENTS[liveFeedIdx];
      el.classList.remove("feed-swap");
    }, 180);
  }, 2200);
}

function bindLiveMediaControls() {
  startLiveFeed();
  const expandBtn = document.getElementById("expandMediaBtn");
  const mediaFrame = document.getElementById("mediaFrame");
  if (expandBtn && mediaFrame) {
    expandBtn.addEventListener("click", () => {
      const expanded = mediaFrame.classList.toggle("media-expanded");
      expandBtn.textContent = expanded ? "Collapse" : "Expand";
    });
  }
}

// music-agent Wide Gallery Showcase
const showcaseTabs = document.querySelectorAll("[data-detail]");
const musicGalleryBody = document.getElementById("musicGalleryBody");

function renderMusicGallery(key) {
  const item = MUSIC_GALLERY[key];
  if (!item || !musicGalleryBody) return;

  showcaseTabs.forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.detail === key);
  });

  const stageHtml = item.media
    ? `<div class="live-preview gallery-stage">
        <div class="live-feed-bar">
          <span class="live-dot" aria-hidden="true"></span>
          <span class="live-feed-text" id="liveFeedText">Syncing → Rave Signal · Hard Techno ✓</span>
          <button type="button" class="expand-btn" id="expandMediaBtn">Expand</button>
        </div>
        <figure class="media-frame media-cropped" id="mediaFrame">
          <img src="${escapeHtml(item.media.src)}" alt="${escapeHtml(item.media.alt)}" loading="lazy" />
          <div class="media-fade" aria-hidden="true"></div>
        </figure>
      </div>`
    : `<pre class="showcase-code gallery-stage"><code>${escapeHtml(item.code)}</code></pre>`;

  const colsHtml = item.columns
    .map(
      (col) => `
      <div class="gallery-spec-item">
        <h3>${escapeHtml(col.title)}</h3>
        <p>${escapeHtml(col.body)}</p>
      </div>`
    )
    .join("");

  musicGalleryBody.innerHTML = `${stageHtml}<div class="gallery-specs">${colsHtml}</div>`;

  if (item.media) {
    bindLiveMediaControls();
  } else {
    stopLiveFeed();
  }
}

showcaseTabs.forEach((tab) => {
  tab.addEventListener("click", () => renderMusicGallery(tab.dataset.detail));
});

// TokenBar Spotlight Vignette + Tabs
const QUOTA_STATES = {
  healthy: { pct: 82, reset: "resets 3h 42m", level: "ok" },
  warn: { pct: 38, reset: "resets 1h 55m", level: "warn" },
  danger: { pct: 14, reset: "resets 32m", level: "danger" },
};

let currentQuotaState = QUOTA_STATES.healthy;
let currentPillStyle = "both";

function getMenuPillText() {
  const pctStr = `${currentQuotaState.pct}%`;
  if (currentPillStyle === "tokens") return "1.8M";
  if (currentPillStyle === "quota") return pctStr;
  return `${pctStr} · 1.8M`;
}

function updateTokenBarSimulator() {
  const pillText = document.getElementById("tbMenuPillText");
  const gaugeIcon = document.getElementById("tbGaugeIcon");
  const fivePct = document.getElementById("tbFivePct");
  const fiveReset = document.getElementById("tbFiveReset");
  const fiveBar = document.getElementById("tbFiveBar");

  if (pillText) pillText.textContent = getMenuPillText();

  if (gaugeIcon) {
    gaugeIcon.classList.remove("is-warn", "is-danger");
    if (currentQuotaState.level === "warn") gaugeIcon.classList.add("is-warn");
    if (currentQuotaState.level === "danger") gaugeIcon.classList.add("is-danger");
  }

  if (fivePct) {
    fivePct.textContent = `${currentQuotaState.pct}% left`;
    fivePct.className = `tb-status-${currentQuotaState.level}`;
  }

  if (fiveReset) fiveReset.textContent = currentQuotaState.reset;

  if (fiveBar) {
    fiveBar.style.width = `${currentQuotaState.pct}%`;
    fiveBar.className = `tb-bar-fill tb-fill-${currentQuotaState.level}`;
  }
}

const tbStyleSelect = document.getElementById("tbStyleSelect");
if (tbStyleSelect) {
  tbStyleSelect.addEventListener("change", () => {
    currentPillStyle = tbStyleSelect.value;
    updateTokenBarSimulator();
  });
}

const quotaSimBtns = document.querySelectorAll("[data-quota-sim]");
quotaSimBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.quotaSim;
    if (!QUOTA_STATES[key]) return;
    currentQuotaState = QUOTA_STATES[key];
    quotaSimBtns.forEach((b) => b.classList.toggle("active", b === btn));
    updateTokenBarSimulator();
  });
});

const tbRefreshBtn = document.getElementById("tbRefreshBtn");
const tbUpdatedTime = document.getElementById("tbUpdatedTime");
if (tbRefreshBtn && tbUpdatedTime) {
  tbRefreshBtn.addEventListener("click", () => {
    tbRefreshBtn.classList.add("tb-spin");
    tbUpdatedTime.textContent = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    setTimeout(() => tbRefreshBtn.classList.remove("tb-spin"), 350);
  });
}

const tbTabs = document.querySelectorAll("[data-tb-tab]");
const tbWidgetPane = document.getElementById("tokenBarWidgetPane");
const tbCodePane = document.getElementById("tokenBarCodePane");

function renderTokenBarTab(key) {
  if (!tbWidgetPane || !tbCodePane) return;
  tbTabs.forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.tbTab === key);
  });

  if (key === "widget") {
    tbWidgetPane.hidden = false;
    tbCodePane.hidden = true;
  } else {
    tbWidgetPane.hidden = true;
    tbCodePane.hidden = false;
    const code = TOKENBAR_CODE_PANES[key] || "";
    tbCodePane.innerHTML = `<pre class="showcase-code"><code>${escapeHtml(code)}</code></pre>`;
  }
}

tbTabs.forEach((tab) => {
  tab.addEventListener("click", () => renderTokenBarTab(tab.dataset.tbTab));
});

// Quickstart target switcher
const quickstartTabs = document.querySelectorAll("[data-quickstart]");
const quickstartLabel = document.getElementById("quickstartLabel");
const quickstartCopyBtn = document.getElementById("quickstartCopyBtn");
const quickstartCode = document.getElementById("quickstartCode");

function renderQuickstart(key) {
  const item = QUICKSTART_ITEMS[key];
  if (!item || !quickstartLabel || !quickstartCopyBtn || !quickstartCode) return;

  quickstartTabs.forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.quickstart === key);
  });

  quickstartLabel.textContent = item.label;
  quickstartCopyBtn.setAttribute("data-copy", item.copy);
  quickstartCode.innerHTML = `<code>${item.html}</code>`;
}

quickstartTabs.forEach((tab) => {
  tab.addEventListener("click", () => renderQuickstart(tab.dataset.quickstart));
});

// Catalog filter (agents.html)
const filterTabs = document.querySelectorAll("[data-filter]");
const catalogEntries = document.querySelectorAll(".catalog-entry[data-category]");

filterTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const target = tab.dataset.filter;
    filterTabs.forEach((btn) => btn.classList.toggle("active", btn === tab));
    catalogEntries.forEach((entry) => {
      entry.hidden = target !== "all" && entry.dataset.category !== target;
    });
  });
});

// Copy buttons
document.querySelectorAll("[data-copy]").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const text = btn.getAttribute("data-copy");
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      const label = btn.querySelector(".copy-badge") || btn;
      const prev = label.textContent;
      label.textContent = "Copied";
      setTimeout(() => {
        label.textContent = prev;
      }, 1600);
    } catch {
      // Clipboard API unavailable
    }
  });
});

if (terminalOutput) renderStage("export");
if (musicGalleryBody) {
  renderMusicGallery("workflow");
} else if (document.getElementById("liveFeedText")) {
  bindLiveMediaControls();
}
if (quickstartCode) {
  renderQuickstart("music-agent");
}
