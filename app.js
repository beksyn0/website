let activeType = "all";
let watchlist = JSON.parse(localStorage.getItem("sinevibe_watchlist")) || [];
let reviews = JSON.parse(localStorage.getItem("sinevibe_reviews")) || {
  1: [{ rating: 10, text: "Sinema tarihinin en etkileyici bilim kurgu başyapıtlarından biri." }],
  3: [{ rating: 10, text: "Karakter gelişimi kusursuz ilerleyen efsane dizi." }]
};

const mediaGrid = document.getElementById("mediaGrid");
const searchInput = document.getElementById("searchInput");
const genreSelect = document.getElementById("genreSelect");
const sortSelect = document.getElementById("sortSelect");
const watchlistCount = document.getElementById("watchlistCount");

function generatePosterSVG(item) {
  return `
    <svg viewBox="0 0 400 240" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad-${item.id}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${item.color1}" />
          <stop offset="100%" stop-color="#0b0e14" />
        </linearGradient>
      </defs>
      <rect width="400" height="240" fill="url(#grad-${item.id})" />
      <circle cx="330" cy="50" r="65" fill="${item.color2}" fill-opacity="0.22" />
      <circle cx="70" cy="200" r="90" fill="${item.color2}" fill-opacity="0.14" />
      <text x="24" y="165" fill="#ffffff" font-family="Segoe UI, sans-serif" font-size="22" font-weight="bold">
        ${item.title.length > 26 ? item.title.slice(0, 26) + "..." : item.title}
      </text>
      <text x="24" y="195" fill="${item.color2}" font-family="Segoe UI, sans-serif" font-size="14" font-weight="600">
        ${item.director} • ${item.year}
      </text>
    </svg>
  `;
}

function renderMedia() {
  const query = searchInput.value.toLowerCase().trim();
  const genre = genreSelect.value;
  const sortBy = sortSelect.value;

  let filtered = MEDIA_DATA.filter(item => {
    const matchType = activeType === "all" || item.type === activeType;
    const matchGenre = genre === "all" || item.genre === genre;
    const matchQuery =
      item.title.toLowerCase().includes(query) ||
      item.director.toLowerCase().includes(query);
    return matchType && matchGenre && matchQuery;
  });

  filtered.sort((a, b) => {
    if (sortBy === "rating") return b.rating - a.rating;
    if (sortBy === "year") return b.year - a.year;
    return a.title.localeCompare(b.title, "tr");
  });

  mediaGrid.innerHTML = filtered.map(item => {
    const inList = watchlist.some(w => w.id === item.id);
    return `
      <article class="card">
        <div class="poster-wrapper" onclick="openModal(${item.id})">
          ${generatePosterSVG(item)}
          <span class="type-tag">${item.type}</span>
          <span class="rating-tag">⭐ ${item.rating}</span>
        </div>
        <div class="card-body">
          <h3 class="card-title" onclick="openModal(${item.id})">${item.title}</h3>
          <div class="card-sub">${item.genre} • ${item.year} • ${item.duration}</div>
          <p class="card-desc">${item.summary}</p>
          <div class="card-actions">
            <button class="btn btn-outline" onclick="openModal(${item.id})">Detay</button>
            <button class="btn ${inList ? 'btn-gold' : 'btn-primary'}" onclick="toggleWatchlist(${item.id})">
              ${inList ? '✓ Listede' : '+ Listem'}
            </button>
          </div>
        </div>
      </article>
    `;
  }).join("");

  updateWatchlistUI();
}

function toggleWatchlist(id) {
  const index = watchlist.findIndex(w => w.id === id);
  if (index > -1) {
    watchlist.splice(index, 1);
  } else {
    watchlist.push({ id, watched: false });
  }
  localStorage.setItem("sinevibe_watchlist", JSON.stringify(watchlist));
  renderMedia();
}

function toggleWatchedStatus(id) {
  const item = watchlist.find(w => w.id === id);
  if (item) {
    item.watched = !item.watched;
    localStorage.setItem("sinevibe_watchlist", JSON.stringify(watchlist));
    updateWatchlistUI();
  }
}

function updateWatchlistUI() {
  watchlistCount.textContent = watchlist.length;
  const container = document.getElementById("watchlistItems");
  if (watchlist.length === 0) {
    container.innerHTML = `<p style="color:#94a3b8;">İzleme listeniz henüz boş.</p>`;
    return;
  }

  container.innerHTML = watchlist.map(entry => {
    const media = MEDIA_DATA.find(m => m.id === entry.id);
    if (!media) return "";
    return `
      <div class="watch-item">
        <div>
          <strong style="text-decoration:${entry.watched ? 'line-through' : 'none'}">${media.title}</strong>
          <div style="font-size:0.8rem; color:#94a3b8;">${entry.watched ? '✅ İzlendi' : '⏳ İzlenecek'}</div>
        </div>
        <div style="display:flex; gap:6px;">
          <button class="btn btn-outline" style="padding:5px 8px; font-size:0.78rem;" onclick="toggleWatchedStatus(${media.id})">
            ${entry.watched ? 'Geri Al' : 'İzledim'}
          </button>
          <button class="btn btn-primary" style="padding:5px 8px; font-size:0.78rem;" onclick="toggleWatchlist(${media.id})">Sil</button>
        </div>
      </div>
    `;
  }).join("");
}

function openModal(id) {
  const item = MEDIA_DATA.find(m => m.id === id);
  if (!item) return;

  const itemReviews = reviews[id] || [];
  const modalBody = document.getElementById("modalBody");
  modalBody.innerHTML = `
    <span class="badge">${item.type.toUpperCase()} • ${item.genre}</span>
    <h2 style="font-size:1.8rem; margin-bottom:6px;">${item.title}</h2>
    <p style="color:#94a3b8; margin-bottom:14px;">Yönetmen: <strong>${item.director}</strong> | Yıl: ${item.year} | Süre: ${item.duration} | Puan: ⭐ ${item.rating}</p>
    <p style="margin-bottom:14px;">${item.summary}</p>
    <div class="trailer-box">
      <p style="font-weight:700; color:#f59e0b; margin-bottom:6px;">🎬 Resmi Fragman Önizlemesi</p>
      <p style="font-size:0.88rem; color:#94a3b8;">${item.title} (${item.year}) — HD Sinematik Tanıtım Modu</p>
    </div>
    <div class="review-section">
      <h3>💬 İzleyici Yorumları (${itemReviews.length})</h3>
      <div class="review-form">
        <select id="reviewRating">
          <option value="10">10 ⭐</option>
          <option value="9">9 ⭐</option>
          <option value="8">8 ⭐</option>
          <option value="7">7 ⭐</option>
          <option value="6">6 ⭐</option>
        </select>
        <input type="text" id="reviewText" placeholder="Yorumunuzu yazın..." />
        <button class="btn btn-gold" onclick="addReview(${item.id})">Gönder</button>
      </div>
      <div>
        ${itemReviews.map(r => `<div class="review-item"><strong>⭐ ${r.rating}/10:</strong> ${r.text}</div>`).join("")}
      </div>
    </div>
  `;
  document.getElementById("detailModal").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("detailModal").classList.add("hidden");
}

function addReview(id) {
  const rating = document.getElementById("reviewRating").value;
  const textInput = document.getElementById("reviewText");
  const text = textInput.value.trim();
  if (!text) return;

  if (!reviews[id]) reviews[id] = [];
  reviews[id].unshift({ rating, text });
  localStorage.setItem("sinevibe_reviews", JSON.stringify(reviews));
  openModal(id);
}

document.querySelectorAll(".filter-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    activeType = btn.dataset.type;
    renderMedia();
  });
});

searchInput.addEventListener("input", renderMedia);
genreSelect.addEventListener("change", renderMedia);
sortSelect.addEventListener("change", renderMedia);

document.getElementById("randomBtn").addEventListener("click", () => {
  const randomItem = MEDIA_DATA[Math.floor(Math.random() * MEDIA_DATA.length)];
  openModal(randomItem.id);
});

document.getElementById("watchlistToggleBtn").addEventListener("click", () => {
  document.getElementById("watchlistDrawer").classList.remove("hidden");
});

document.getElementById("closeDrawerBtn").addEventListener("click", () => {
  document.getElementById("watchlistDrawer").classList.add("hidden");
});

renderMedia();
