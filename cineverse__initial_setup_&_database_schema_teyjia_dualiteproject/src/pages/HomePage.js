import MovieCarousel from '../components/MovieCarousel';
import { supabase } from '../supabaseClient';
import { showToast } from '../utils/toast';
import LoadingSpinner from '../components/LoadingSpinner';

const HomePage = {
  render: async () => {
    return `
      <div class="container">
        <div id="home-content">
          ${LoadingSpinner.render()}
        </div>
      </div>
    `;
  },
  afterRender: async () => {
    const content = document.getElementById('home-content');
    try {
      const { data: movies, error } = await supabase
        .from('movies')
        .select('*')
        .order('release_date', { ascending: false });

      if (error) throw error;

      const now = new Date();
      const nowShowingMovies = movies.filter(m => new Date(m.release_date) <= now);
      const upcomingMovies = movies.filter(m => new Date(m.release_date) > now);

      let html = '';
      if (nowShowingMovies.length > 0) {
        html += `<div id="now-showing-carousel"></div>`;
      }
      if (upcomingMovies.length > 0) {
        html += `<div id="upcoming-carousel"></div>`;
      }
      if (html === '') {
        html = `<p class="text-center">No movies found. Check back soon!</p>`;
      }
      content.innerHTML = html;

      if (nowShowingMovies.length > 0) {
        const nowShowingContainer = document.getElementById('now-showing-carousel');
        nowShowingContainer.innerHTML = MovieCarousel.render('now-showing', 'Now Showing');
        await MovieCarousel.afterRender('now-showing', nowShowingMovies);
      }

      if (upcomingMovies.length > 0) {
        const upcomingContainer = document.getElementById('upcoming-carousel');
        upcomingContainer.innerHTML = MovieCarousel.render('upcoming', 'Upcoming Movies');
        await MovieCarousel.afterRender('upcoming', upcomingMovies);
      }

    } catch (error) {
      showToast('Could not fetch movies. Please try again later.', 'error');
      content.innerHTML = `<p class="text-center error-message">Failed to load movies.</p>`;
      console.error('Error fetching movies:', error);
    }
  },
};

export default HomePage;
