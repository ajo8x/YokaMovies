let allMovies = [];
const moviesPerPage = 30;
let currentPage = 1;

// Render movies into the grid (with hover info)
function renderMovies(movies) {
  const grid = document.getElementById('movie-grid');
  if (!grid) return;

  if (movies.length === 0) {
    grid.innerHTML = `<p style="color:#e9a00e; font-size:18px;">No results found.</p>`;
    return;
  }

  grid.innerHTML = movies.map(movie => `
    <a href="media.html?slug=${movie.slug}" class="movie-card">
      <img src="${movie.poster}" alt="${movie.title} Poster" loading="lazy" />
      <div class="title-bar">${movie.title}</div>
      <div class="hover-info">
        <div class="blur-layer"></div>
        <div class="info-content">
          <p>🧨 ${Array.isArray(movie.genre) ? movie.genre.join(', ') : movie.genre} | ⏱ ${movie.length} | ⭐ ${movie.rating}</p>
          <p>📅 ${movie.year} | 🌍 ${movie.language} | 🔞 ${movie.age}</p>
        </div>
      </div>
    </a>
  `).join('');
}

// Render a specific page
function renderPage(page) {
  const start = (page - 1) * moviesPerPage;
  const end = start + moviesPerPage;
  const pageMovies = allMovies.slice(start, end);
  renderMovies(pageMovies);
}

// Setup pagination buttons
function setupPagination() {
  const footer = document.querySelector("footer");
  const totalPages = Math.ceil(allMovies.length / moviesPerPage);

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

// Load movies list
function loadMovies() {
  fetch('data/movies.json')
    .then(res => res.json())
    .then(data => {
      allMovies = Array.isArray(data) ? data : data.movies || [];
      renderPage(currentPage);
      setupPagination();
      setupLiveSearchSuggestions();
      setupGenreFilter();
    })
    .catch(err => console.error('Error loading movies:', err));
}

// Initialise movies page
document.addEventListener('DOMContentLoaded', () => {
  loadMovies();
  initCarousel();
  setupMobileSearchListeners();
});
