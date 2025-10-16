import router from '../../main';
import { supabase } from '../supabaseClient';
import { showToast } from '../utils/toast';
import LoadingSpinner from '../components/LoadingSpinner';

const getYouTubeEmbedUrl = (url) => {
  if (!url) return '';
  try {
    const urlObj = new URL(url);
    if (urlObj.hostname === 'youtu.be') {
      return `https://www.youtube.com/embed/${urlObj.pathname.slice(1)}`;
    }
    if (urlObj.hostname.includes('youtube.com')) {
      const videoId = urlObj.searchParams.get('v');
      if (videoId) {
        return `https://www.youtube.com/embed/${videoId}`;
      }
    }
  } catch (e) {
    console.error('Invalid trailer URL', e);
    return '';
  }
  return '';
};

const MoviePage = (id) => ({
  render: async () => {
    return `
      <div class="container" id="movie-details-container">
        ${LoadingSpinner.render()}
      </div>
    `;
  },
  afterRender: async () => {
    const container = document.getElementById('movie-details-container');
    const { data: movie, error } = await supabase
      .from('movies')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !movie) {
      showToast('Movie not found.', 'error');
      container.innerHTML = `<p class="text-center">This movie could not be found. <a href="/" data-navigo>Go back home</a>.</p>`;
      router.updatePageLinks();
      return;
    }

    const embedUrl = getYouTubeEmbedUrl(movie.trailer_url);

    container.innerHTML = `
      <div class="movie-details-page">
        <div class="poster-container">
          <img src="${movie.poster_url}" alt="${movie.title}">
        </div>
        <div class="info-container">
          <h1>${movie.title}</h1>
          <div class="movie-meta">
            <span>${movie.genre}</span>
            <span>${movie.duration} mins</span>
            <span>Released: ${new Date(movie.release_date).toLocaleDateString()}</span>
          </div>
          <p class="description">${movie.description}</p>
          <button id="book-ticket-btn" class="btn btn-large">Book Tickets</button>
        </div>
        ${embedUrl ? `
        <div class="trailer-container">
          <h2 class="section-title">Watch Trailer</h2>
          <iframe src="${embedUrl}" title="YouTube video player for ${movie.title}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
        </div>
        ` : ''}
      </div>
    `;

    document.getElementById('book-ticket-btn').addEventListener('click', () => {
      router.navigate(`/seats/${movie.id}`);
    });
  },
});

export default MoviePage;
