export function createAppRoot(container) {
  container.innerHTML = `
    <div class="top-bar">
      <span class="label">Live webcams</span>
      <span id="statusText">Loading…</span>
    </div>
    <div class="cards" id="cards"></div>
    <div class="details" id="details">
      <div class="details-header">
        <div class="details-title" id="detailsTitle">No camera selected</div>
        <div id="detailsStatusPill" class="pill">—</div>
      </div>
      <div class="details-body" id="detailsBody">
        <div class="player centered">
          <div class="small-muted">Select a camera above</div>
        </div>
      </div>
    </div>
  `;
}

export function renderLoading(container) {
  const cards = container.querySelector("#cards");
  const statusText = container.querySelector("#statusText");
  statusText.textContent = "Fetching…";
  cards.innerHTML = `
    <div class="card">
      <div class="thumb centered">
        <div class="loader"></div>
      </div>
      <div class="card-main">
        <div class="card-title">Loading webcams…</div>
        <div class="card-meta">Contacting API</div>
      </div>
    </div>
  `;
}

export function renderError(container, error) {
  const cards = container.querySelector("#cards");
  const statusText = container.querySelector("#statusText");
  statusText.textContent = "Error";
  const message =
    (error && (error.message || error.toString())) || "Unknown error";
  cards.innerHTML = `
    <div class="card">
      <div class="thumb centered">
        <span>!</span>
      </div>
      <div class="card-main">
        <div class="card-title">Could not load webcams</div>
        <div class="card-meta error">${escapeHtml(message)}</div>
      </div>
    </div>
  `;
  const detailsBody = container.querySelector("#detailsBody");
  const detailsTitle = container.querySelector("#detailsTitle");
  const pill = container.querySelector("#detailsStatusPill");
  detailsTitle.textContent = "API error";
  pill.textContent = "Error";
  pill.className = "pill red";
  detailsBody.innerHTML = `
    <div class="player centered">
      <div class="small-muted">
        Check your network connection or API key.
      </div>
    </div>
  `;
}

export function renderWebcams(container, payload) {
  const cards = container.querySelector("#cards");
  const statusText = container.querySelector("#statusText");

  const webcams = (payload && payload.data && payload.data.data) || [];
  if (!Array.isArray(webcams) || webcams.length === 0) {
    statusText.textContent = "No cameras";
    cards.innerHTML = `
      <div class="card">
        <div class="thumb centered">—</div>
        <div class="card-main">
          <div class="card-title">No webcams found</div>
          <div class="card-meta">Try changing country or filters</div>
        </div>
      </div>
    `;
    return;
  }

  statusText.textContent = `${webcams.length} loaded`;

  cards.innerHTML = "";
  webcams.forEach((cam, index) => {
    const card = document.createElement("div");
    card.className = "card";
    card.dataset.index = String(index);

    const thumbUrl = cam.thumbnail_url || cam.snapshot_url || null;
    const title = cam.title || cam.name || `Camera #${index + 1}`;
    const city = cam.city || cam.location || cam.country_code || "";

    card.innerHTML = `
      <div class="thumb">
        ${
          thumbUrl
            ? `<img src="${escapeHtml(thumbUrl)}" alt="${escapeHtml(
                title
              )} thumbnail">`
            : `<span style="font-size:10px;color:#666;">No preview</span>`
        }
      </div>
      <div class="card-main">
        <div class="card-title">${escapeHtml(title)}</div>
        <div class="card-meta">
          <span class="status-dot ${
            cam.is_online === false ? "offline" : ""
          }"></span>
          ${escapeHtml(city || "Unknown location")}
        </div>
      </div>
    `;

    cards.appendChild(card);
  });

  const first = cards.querySelector(".card");
  if (first) {
    first.classList.add("selected");
    showDetails(container, webcams[0]);
  }

  cards.addEventListener("click", (e) => {
    const card = e.target.closest(".card");
    if (!card) return;
    const idx = parseInt(card.dataset.index, 10);
    const cam = webcams[idx];
    cards.querySelectorAll(".card").forEach((c) => c.classList.remove("selected"));
    card.classList.add("selected");
    showDetails(container, cam);
  });
}

function showDetails(container, cam) {
  const detailsTitle = container.querySelector("#detailsTitle");
  const detailsBody = container.querySelector("#detailsBody");
  const pill = container.querySelector("#detailsStatusPill");

  const title = cam.title || cam.name || "Camera";
  detailsTitle.textContent = title;

  const online = cam.is_online !== false;
  pill.textContent = online ? "Online" : "Offline";
  pill.className = "pill " + (online ? "green" : "red");

  const stream =
    cam.stream_url || cam.hls_url || cam.m3u8_url || cam.live_url || null;
  const snapshot = cam.snapshot_url || cam.thumbnail_url || null;
  const location = cam.city || cam.location || "";
  const country = cam.country_code || "";

  const locationText =
    [location, country].filter(Boolean).join(", ") || "Unknown location";

  const hasVideo = !!(stream && online);

  if (hasVideo) {
    detailsBody.innerHTML = `
      <div class="player">
        <video src="${escapeHtml(
          stream
        )}" autoplay muted playsinline controls></video>
        <span class="player-overlay-text">Live</span>
      </div>
      <div class="info-row">
        <span>${escapeHtml(locationText)}</span>
        <span class="debug">${escapeHtml(shorten(stream, 40))}</span>
      </div>
    `;
  } else if (snapshot) {
    detailsBody.innerHTML = `
      <div class="player">
        <img src="${escapeHtml(snapshot)}" alt="${escapeHtml(
      title
    )} snapshot">
        <span class="player-overlay-text">${
          online ? "Snapshot" : "Offline"
        }</span>
      </div>
      <div class="info-row">
        <span>${escapeHtml(locationText)}</span>
        <span class="debug">${online ? "Still image" : "No live stream"}</span>
      </div>
    `;
  } else {
    detailsBody.innerHTML = `
      <div class="player centered">
        <div class="small-muted">
          No media available for this camera.
        </div>
      </div>
      <div class="info-row">
        <span>${escapeHtml(locationText)}</span>
        <span class="debug">No stream/snapshot URLs</span>
      </div>
    `;
  }
}

function escapeHtml(str) {
  if (str == null) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function shorten(str, maxLen) {
  if (!str) return "";
  const s = String(str);
  if (s.length <= maxLen) return s;
  return s.slice(0, maxLen - 1) + "…";
}