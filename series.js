let allSeries = [];
const seriesPerPage = 30;
let currentPage = 1;

// Render series into the grid (with hover info)
function renderSeries(seriesList) {
  const grid = document.getElementById('series-grid');
  if (!grid) return;

  if (seriesList.length === 0) {
    grid.innerHTML = `<p style="color:#e9a00e; font-size:18px;">No results found.</p>`;
    return;
  }

  grid.innerHTML = seriesList.map(series => `
    <a href="media.html?slug=${series.slug}" class="movie-card">
      <img src="${series.poster}" alt="${series.title} Poster" loading="lazy" />
      <div class="title-bar">${series.title}</div>
      <div class="hover-info">
        <div class="blur-layer"></div>
        <div class="info-content">
          <p>🧨 ${Array.isArray(series.genre) ? series.genre.join(', ') : series.genre} | ⏱ ${series.length} | ⭐ ${series.rating}</p>
          <p>📅 ${series.year} | 🌍 ${series.language} | 🔞 ${series.age}</p>
        </div>
      </div>
    </a>
  `).join('');
}

// Render a specific page
function renderPage(page) {
  const start = (page - 1) * seriesPerPage;
  const end = start + seriesPerPage;
  const pageSeries = allSeries.slice(start, end);
  renderSeries(pageSeries);
}

// Setup pagination buttons
function setupPagination() {
  const footer = document.querySelector("footer");
  const totalPages = Math.ceil(allSeries.length / seriesPerPage);

  const pagination = document.createElement("div");
  pagination.classList.add("pagination");

  for (let i = 1; i <= totalPages; i++) {
    const btn = document.createElement("button");
    btn.textContent = i;
    btn.addEventListener("click", () => {
      currentPage = i;
      renderPage(currentPage);
    });
    pagination.appendChild(btn);
  }

  footer.appendChild(pagination);
}

// Load series list
function loadSeries() {
  fetch('data/series.json')
    .then(res => res.json())
    .then(data => {
      allSeries = Array.isArray(data) ? data : data.series || [];
      renderPage(currentPage);
      setupPagination();
      setupLiveSearchSuggestions();
      setupGenreFilter();
    })
    .catch(err => console.error('Error loading series:', err));
}

// Initialise series page
document.addEventListener('DOMContentLoaded', () => {
  loadSeries();
  initCarousel();
  setupMobileSearchListeners();
});
