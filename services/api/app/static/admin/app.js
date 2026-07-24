const $ = (id) => document.getElementById(id);

const state = {
  baseUrl: localStorage.getItem("nepal_oral_api_base") || "http://127.0.0.1:8001",
  apiKey: localStorage.getItem("nepal_oral_api_key") || "",
};

$("baseUrl").value = state.baseUrl;
$("apiKey").value = state.apiKey;

function headers(json = true) {
  const h = {};
  if (json) h.Accept = "application/json";
  if (state.apiKey) h["X-API-Key"] = state.apiKey;
  return h;
}

function showError(msg) {
  const el = $("error");
  if (!msg) {
    el.hidden = true;
    el.textContent = "";
    return;
  }
  el.hidden = false;
  el.textContent = msg;
}

async function api(path, opts = {}) {
  const url = `${state.baseUrl.replace(/\/+$/, "")}${path}`;
  const res = await fetch(url, {
    ...opts,
    headers: { ...headers(!(opts.body instanceof FormData)), ...(opts.headers || {}) },
  });
  if (!res.ok) {
    let detail = `${res.status}`;
    try {
      const body = await res.json();
      if (body.detail) detail = typeof body.detail === "string" ? body.detail : JSON.stringify(body.detail);
    } catch {
      /* ignore */
    }
    throw new Error(detail);
  }
  if (res.status === 204) return null;
  const ct = res.headers.get("content-type") || "";
  if (ct.includes("application/json")) return res.json();
  return res;
}

async function connect() {
  state.baseUrl = $("baseUrl").value.trim().replace(/\/+$/, "");
  state.apiKey = $("apiKey").value.trim();
  localStorage.setItem("nepal_oral_api_base", state.baseUrl);
  localStorage.setItem("nepal_oral_api_key", state.apiKey);
  showError("");
  try {
    const me = await api("/v1/me");
    $("me").textContent = `Connected as ${me.display_name} · org ${me.org_id} · role ${me.role}`;
    await refresh();
  } catch (e) {
    $("me").textContent = "";
    showError(e.message || String(e));
  }
}

function audioUrl(id) {
  const base = state.baseUrl.replace(/\/+$/, "");
  const key = state.apiKey ? `?` : "";
  // fetch with header for audio — use blob URLs instead
  return { id, base };
}

async function loadAudio(id, audioEl) {
  const res = await fetch(`${state.baseUrl.replace(/\/+$/, "")}/v1/clips/${id}/audio`, {
    headers: headers(false),
  });
  if (!res.ok) throw new Error(`Audio ${res.status}`);
  const blob = await res.blob();
  audioEl.src = URL.createObjectURL(blob);
}

async function setReview(id, review_status) {
  await api(`/v1/clips/${id}/review`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", ...headers() },
    body: JSON.stringify({ review_status }),
  });
  await refresh();
}

async function refresh() {
  showError("");
  const status = $("statusFilter").value;
  const q = status ? `?review_status=${encodeURIComponent(status)}` : "";
  try {
    const clips = await api(`/v1/clips${q}`);
    $("count").textContent = `${clips.length} clip(s)`;
    const list = $("list");
    list.innerHTML = "";
    if (!clips.length) {
      list.innerHTML = `<p class="muted">No clips for this filter.</p>`;
      return;
    }
    for (const c of clips) {
      const card = document.createElement("article");
      card.className = "card";
      card.innerHTML = `
        <div class="row">
          <strong>${c.mode}</strong>
          <span class="badge ${c.review_status}">${c.review_status}</span>
          <span class="badge">${c.license}</span>
        </div>
        <div class="meta">
          id ${c.id.slice(0, 8)}… · org ${c.org_id || "—"} · track ${c.track_id}
          · variety ${c.variety_id || "—"} · ${(c.audio_bytes / 1024).toFixed(1)} KB
        </div>
        <div class="meta">${c.note ? `note: ${c.note}` : ""} · ${c.created_at}</div>
        <audio controls preload="none"></audio>
        <div class="actions">
          <button type="button" class="secondary btn-load">Load audio</button>
          <button type="button" class="ok btn-approve">Approve</button>
          <button type="button" class="danger btn-reject">Reject</button>
          <button type="button" class="secondary btn-withdraw">Withdraw</button>
        </div>
      `;
      const audio = card.querySelector("audio");
      card.querySelector(".btn-load").onclick = () =>
        loadAudio(c.id, audio).catch((e) => showError(e.message));
      card.querySelector(".btn-approve").onclick = () =>
        setReview(c.id, "approved").catch((e) => showError(e.message));
      card.querySelector(".btn-reject").onclick = () =>
        setReview(c.id, "rejected").catch((e) => showError(e.message));
      card.querySelector(".btn-withdraw").onclick = () =>
        setReview(c.id, "withdrawn").catch((e) => showError(e.message));
      list.appendChild(card);
    }
  } catch (e) {
    showError(e.message || String(e));
  }
}

$("btnConnect").onclick = () => connect();
$("btnRefresh").onclick = () => refresh();
$("statusFilter").onchange = () => refresh();

// Auto-connect on load for open local dev
connect();
