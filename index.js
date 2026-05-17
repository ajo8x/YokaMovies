let allMedia = [];

async function loadMediaData() {
  const [moviesRes, seriesRes] = await Promise.all([
    fetch('data/movies.json').then(res => res.json()).catch(() => []),
    fetch('data/series.json').then(res => res.json()).catch(() => [])
  ]);

  const movies = Array.isArray(moviesRes) ? moviesRes : moviesRes.movies || [];
  const series = Array.isArray(seriesRes) ? seriesRes : seriesRes.series || [];
  allMedia = [...movies, ...series];
}

function showSuggestions(query) {
  const suggestionsEl = document.getElementById('searchSuggestions');
  suggestionsEl.innerHTML = '';

  if (!query) {
    suggestionsEl.style.display = 'none';
    return;
  }

  const matches = allMedia.filter(m =>
    m.title.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 10);

  if (matches.length === 0) {
    suggestionsEl.style.display = 'none';
    return;
  }

  matches.forEach(item => {
    const div = document.createElement('div');
    div.className = 'suggestion-item';
    div.innerHTML = `
      <img src="${item.poster}" alt="${item.title}" />
      <div class="suggestion-info">
        <span>${item.title}</span>
        <span class="meta">${item.year} • ${item.type}</span>
      </div>
    `;
    div.addEventListener('click', () => {
      window.location.href = `media.html?slug=${item.slug}`;
    });
    suggestionsEl.appendChild(div);
  });

  suggestionsEl.style.display = 'block';
}

document.addEventListener('DOMContentLoaded', async () => {
  await loadMediaData();

  const input = document.getElementById('searchInput');
  input.addEventListener('input', () => {
    showSuggestions(input.value.trim());
  });

  document.getElementById('searchBtn').addEventListener('click', () => {
    const query = input.value.trim();
    if (query) showSuggestions(query);
  });
});

