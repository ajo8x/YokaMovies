function loadMediaPage() {
  const urlParams = new URLSearchParams(window.location.search);
  const slug = urlParams.get('slug');

  const detailEl = document.getElementById('media-detail');
  const watchEl = document.getElementById('watch');
  detailEl.innerHTML = '<p>Loading...</p>';

  Promise.all([
    fetch('data/movies.json').then(res => res.json()).catch(() => []),
    fetch('data/series.json').then(res => res.json()).catch(() => [])
  ])
  .then(([movies, series]) => {
    const allMedia = [
      ...(Array.isArray(movies) ? movies : movies.movies || []),
      ...(Array.isArray(series) ? series : series.series || [])
    ];
    const item = allMedia.find(m => m.slug === slug);

    if (!item) {
      detailEl.innerHTML = `<p style="color:#e9a00e;">Not found.</p>`;
      return;
    }

    document.title = `${item.title} | YoKaMovies`;
    if (item.background) {
      document.body.style.backgroundImage = `url('${item.background}')`;
    }

    detailEl.innerHTML = `
      <div class="poster">
        <img src="${item.poster}" alt="${item.title} Poster" />
      </div>
      <div class="info">
        <h2>${item.title}</h2>
        <p><strong>Year:</strong> ${item.year}</p>
        <p><strong>Duration:</strong> ${item.length}</p>
        <p><strong>Rating:</strong> ${item.rating}</p>
        <p><strong>Language:</strong> ${item.language}</p>
        <p><strong>Age:</strong> ${item.age}</p>
        <p>${item.description || ''}</p>
        ${item.trailer ? `<button id="trailerBtn" class="btn">▶️ Watch Trailer</button>` : ''}
      </div>
    `;

    // ✅ Series: show season + episodes
    if (
      item.type &&
      item.type.toLowerCase() === "series" &&
      Array.isArray(item.episodes) &&
      item.episodes.length > 0
    ) {
      watchEl.innerHTML = `
        <div class="season-switcher">
          <label for="seasonSelect">Season:</label>
          <select id="seasonSelect"></select>
        </div>
        <div class="tv-layout">
          <div class="tv-player">
            <video id="episodePlayer" controls width="100%">
              <source src="" type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>
          <div class="tv-episodes">
            <h3>Episodes</h3>
            <div class="episode-list" id="episodeList"></div>
          </div>
        </div>
      `;
      renderSeasonOptions(item);
    }

    // ✅ Movie: show single video player (optional)
    else if (item.type && item.type.toLowerCase() === "movie" && item.videoId) {
      watchEl.innerHTML = `
        <div class="tv-layout">
          <div class="tv-player">
            <iframe id="moviePlayer"
              src="${item.videoId}"
              width="100%"
              height="500"
              frameborder="0"
              allowfullscreen
              allow="autoplay; encrypted-media">
            </iframe>
          </div>
        </div>
      `;
    }

    // ✅ Otherwise: leave watch section empty (only trailer button works)
    else {
      watchEl.innerHTML = "";
    }


    // ✅ Trailer popup logic
    if (item.trailer) {
      const trailerBtn = document.getElementById('trailerBtn');
      const popup = document.getElementById('trailerPopup');
      const closePopup = document.getElementById('closePopup');
      const trailerFrame = document.getElementById('trailerFrame');

      trailerBtn.addEventListener('click', () => {
        trailerFrame.src = item.trailer;
        popup.style.display = 'block';
      });

      closePopup.addEventListener('click', () => {
        popup.style.display = 'none';
        trailerFrame.src = '';
      });

      window.addEventListener('click', (e) => {
        if (e.target === popup) {
          popup.style.display = 'none';
          trailerFrame.src = '';
        }
      });
    }
  })
  .catch(err => {
    detailEl.innerHTML = `<p style="color:red;">Error loading data.</p>`;
    console.error(err);
  });
}

// ✅ Season dropdown + episode rendering
function renderSeasonOptions(item) {
  const seasonSelect = document.getElementById('seasonSelect');
  const seasons = [...new Set(item.episodes.map(ep => ep.season))];

  seasonSelect.innerHTML = seasons.map(season => `
    <option value="${season}">Season ${season}</option>
  `).join('');

  seasonSelect.addEventListener('change', () => {
    renderEpisodes(item, parseInt(seasonSelect.value));
  });

  renderEpisodes(item, seasons[0]); // default to first season
}

function renderEpisodes(item, season) {
  const episodeList = document.getElementById('episodeList');
  const player = document.getElementById('episodePlayer');

  const seasonEpisodes = item.episodes.filter(ep => ep.season === season);

  episodeList.innerHTML = seasonEpisodes.map(ep => `
    <div class="episode-card">
      <h4>S${ep.season}E${ep.episode} ${ep.title || ''}</h4>
      <p>${ep.length}</p>
      <button class="episodeBtn" data-embed="${ep.videoId}">▶ Play</button>
    </div>
  `).join('');

  // Load first episode automatically
  if (seasonEpisodes[0]) {
    player.src = seasonEpisodes[0].videoId;
    const firstCard = episodeList.querySelector('.episode-card');
    if (firstCard) firstCard.classList.add('selected');
  }

  // Attach click logic
  document.querySelectorAll('.episodeBtn').forEach(btn => {
    btn.addEventListener('click', (event) => {
      const embedURL = btn.getAttribute('data-embed');
      player.src = embedURL;

      // Highlight selected episode card
      document.querySelectorAll('.episode-card').forEach(card => {
        card.classList.remove('selected');
      });
      const clickedCard = event.currentTarget.closest('.episode-card');
      if (clickedCard) clickedCard.classList.add('selected');
    });
  });
}


document.addEventListener('DOMContentLoaded', loadMediaPage);
