import { supabase } from '../supabaseClient';
import { showToast } from '../utils/toast';
import LoadingSpinner from '../components/LoadingSpinner';
import router from '../../main';

const BookingsPage = {
  render: async () => {
    return `
      <div class="container bookings-page" id="bookings-container">
        ${LoadingSpinner.render()}
      </div>
    `;
  },
  afterRender: async () => {
    const container = document.getElementById('bookings-container');
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      showToast('You must be logged in to view your bookings.', 'error');
      router.navigate('/login');
      return;
    }

    try {
      const { data: bookings, error } = await supabase
        .from('bookings')
        .select(`
          id,
          booked_at,
          seats,
          amount,
          movie:movies (
            title,
            poster_url
          )
        `)
        .eq('user_id', user.id)
        .order('booked_at', { ascending: false });

      if (error) throw error;

      let content = '<h1>My Bookings</h1>';
      if (bookings.length === 0) {
        content += `
          <div class="text-center">
            <p>You haven't booked any tickets yet.</p>
            <a href="/" data-navigo class="btn mt-2">Browse Movies</a>
          </div>
        `;
      } else {
        content += '<div class="bookings-list">';
        bookings.forEach(booking => {
          content += `
            <div class="booking-card">
              <div class="booking-card-poster">
                <img src="${booking.movie.poster_url}" alt="${booking.movie.title}">
              </div>
              <div class="booking-card-info">
                <h3>${booking.movie.title}</h3>
                <p><strong>Booked on:</strong> ${new Date(booking.booked_at).toLocaleDateString()}</p>
                <p><strong>Seats:</strong> <span class="seats">${booking.seats.join(', ')}</span></p>
                <p><strong>Amount Paid:</strong> $${booking.amount.toFixed(2)}</p>
              </div>
            </div>
          `;
        });
        content += '</div>';
      }
      container.innerHTML = content;
      router.updatePageLinks();

    } catch (error) {
      showToast('Could not fetch your bookings.', 'error');
      container.innerHTML = '<h1>My Bookings</h1><p class="error-message">There was an error loading your bookings. Please try again later.</p>';
      console.error('Error fetching bookings:', error);
    }
  },
};

export default BookingsPage;
