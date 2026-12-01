const STAGES = {
  export: {
    status: "Step 1 · Batch export from Music.app",
    lines: [
      { cls: "term-cmd", text: "$ python3 export.py --favorites --out tracks.json" },
      { cls: "term-muted", text: "Reading local Apple Music library..." },
      { cls: "term-ok", text: "✓ Exported 142 favorited tracks in 0.42s" },
      { cls: "term-muted", text: "Sample:" },
      { cls: "", text: '  { "track_id": "T1", "name": "Rave Signal", "artist": "Charlotte de Witte" }' },
    ],
  },
  classify: {
    status: "Step 2 · Taste-aligned classification + SQLite cache",
    lines: [
      { cls: "term-cmd", text: "$ python3 classify_cli.py --tracks tracks.json --cache cache.db" },
      { cls: "term-ok", text: "✓ 118 tracks matched in local SQLite cache" },
      { cls: "term-muted", text: "Resolving 24 new tracks against your labels.json taxonomy..." },
      { cls: "term-ok", text: "✓ 24 classifications written to assignments.json" },
      { cls: "", text: '  "T1" → "Hard Techno" (confidence: high)' },
    ],
  },
  validate: {
    status: "Step 3 · Verify against your canonical labels",
    lines: [
      { cls: "term-cmd", text: "$ python3 validate.py --assignments assignments.json --labels labels.json" },
      { cls: "term-muted", text: "Checking track IDs and canonical subgenre names..." },
      { cls: "term-ok", text: "✓ 142/142 track IDs verified" },
      { cls: "term-ok", text: "✓ 0 off-taxonomy labels" },
      { cls: "term-muted", text: "Ready to preview changes." },
    ],
  },
  apply: {
    status: "Step 4 · Dry-run preview before touching Music.app",
    lines: [
      { cls: "term-cmd", text: "$ python3 apply.py --assignments assignments.json --dry-run" },
      { cls: "term-warn", text: "=== DRY RUN (no changes written to Music.app) ===" },
      { cls: "", text: "  playlists_planned : 14 additive-only playlists" },
      { cls: "", text: "  backup_snapshot   : backup_grouping.json" },
      { cls: "term-ok", text: "✓ PreToolUse hook active: .delete calls blocked" },
    ],
  },
};

const SHOWCASE_DETAILS = {
  workflow: {
    title: "Sort, tag, and organize your actual library",
    body: "Instead of generating a disposable playlist in a chat window, music-agent reads your favorited tracks from Music.app, classifies them into subgenres you define in labels.json, and writes Grouping tags and additive-only playlists back locally.",
    points: [
      "Zero pip dependencies — pure Python 3.10+ stdlib + AppleScript",
      "Normalized SQLite cache remembers already-classified artists & tracks",
      "Interactive review before any Grouping tag or playlist is touched",
    ],
    media: {
      src: "assets/music-result-demo.png",
      alt: "Apple Music library organized by music-agent with subgenre playlists and Grouping tags",
      caption: "Real Apple Music output — canonical subgenre playlists & Grouping tags synced locally",
    },
  },
  safety: {
    title: "Explicit safety rails before any local write",
    body: "Giving an agent write access to your personal library only works if mistakes are hard to make and easy to undo. Every mutation path is guarded by previews, backups, and tool-level hooks.",
    points: [
      "--dry-run prints the exact Grouping & playlist diff without writing",
      "backup_grouping.json snapshots existing tags before any apply",
      "PreToolUse hook (guard_osascript.py) blocks .delete AppleScript calls",
    ],
    code: `# .agent/hooks/guard_osascript.py\nif ".delete" in command:\n    block("Destructive Music.app operations are disabled")\n\n# Always preview first\n$ python3 apply.py --assignments assignments.json --dry-run`,
  },
  template: {
    title: "Adding future personal workflow agents",
    body: "agent-kit isn't locked into one rigid architecture—future agents will adapt to whatever local app or file workflow they serve, using templates/agent-template/ as a lightweight starting point.",
    points: [
      "Self-contained under agents/<name>/ with its own AGENTS.md & tests/",
      "GitHub Actions automatically discovers agents/*/tests/",
      "Shared philosophy: real local utility + human review before writes",
    ],
    code: `templates/agent-template/\n├── .agent/agents/template-agent/agent.json\n├── AGENTS.md\n├── README.md\n└── tests/test_smoke.py`,
  },
};

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// Terminal tabs & replay
const terminalOutput = document.getElementById("terminalOutput");
const terminalStatusText = document.getElementById("terminalStatusText");
const tabButtons = document.querySelectorAll(".tab-btn");
const replayBtn = document.getElementById("replayPipeline");
let replayTimers = [];

function clearAutoPlay() {
  replayTimers.forEach(clearTimeout);
  replayTimers = [];
}

function renderStage(stageKey) {
  const stage = STAGES[stageKey];
  if (!stage) return;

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

function playSequence() {
  clearAutoPlay();
  ["export", "classify", "validate", "apply"].forEach((key, idx) => {
    replayTimers.push(setTimeout(() => renderStage(key), idx * 1400));
  });
}

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    clearAutoPlay();
    renderStage(btn.dataset.stage);
  });
});

if (replayBtn) {
  replayBtn.addEventListener("click", playSequence);
}

// Showcase tabs
const showcaseTabs = document.querySelectorAll(".seg-btn");
const showcaseBody = document.getElementById("showcaseBody");

function renderShowcase(key) {
  const item = SHOWCASE_DETAILS[key];
  if (!item) return;

  showcaseTabs.forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.detail === key);
  });

  const pointsHtml = item.points.map((p) => `<li>${escapeHtml(p)}</li>`).join("");
  const rightPane = item.media
    ? `<div class="live-preview">
        <div class="live-feed-bar">
          <span class="live-dot" aria-hidden="true"></span>
          <span class="live-feed-text" id="liveFeedText">Syncing → Rave Signal · Hard Techno</span>
          <button type="button" class="expand-btn" id="expandMediaBtn">Expand</button>
        </div>
        <figure class="media-frame media-cropped" id="mediaFrame">
          <img src="${escapeHtml(item.media.src)}" alt="${escapeHtml(item.media.alt)}" loading="lazy" />
          <div class="media-fade" aria-hidden="true"></div>
        </figure>
      </div>`
    : `<pre class="showcase-code"><code>${escapeHtml(item.code)}</code></pre>`;

  showcaseBody.innerHTML = `
    <div class="showcase-copy">
      <h3>${escapeHtml(item.title)}</h3>
      <p>${escapeHtml(item.body)}</p>
      <ul class="showcase-points">${pointsHtml}</ul>
    </div>
    ${rightPane}
  `;

  if (item.media) {
    startLiveFeed();
    const expandBtn = document.getElementById("expandMediaBtn");
    const mediaFrame = document.getElementById("mediaFrame");
    if (expandBtn && mediaFrame) {
      expandBtn.addEventListener("click", () => {
        const expanded = mediaFrame.classList.toggle("media-expanded");
        expandBtn.textContent = expanded ? "Collapse" : "Expand";
      });
    }
  } else {
    stopLiveFeed();
  }
}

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

showcaseTabs.forEach((tab) => {
  tab.addEventListener("click", () => renderShowcase(tab.dataset.detail));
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

if (terminalOutput) renderStage("export");
if (showcaseBody) {
  renderShowcase("workflow");
} else if (document.getElementById("liveFeedText")) {
  bindLiveMediaControls();
}
