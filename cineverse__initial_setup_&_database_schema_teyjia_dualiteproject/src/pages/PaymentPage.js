import router from '../../main';
import { supabase } from '../supabaseClient';
import { showToast } from '../utils/toast';
import LoadingSpinner from '../components/LoadingSpinner';

const PaymentPage = {
  render: async () => {
    return `
      <div class="container" id="payment-container">
        ${LoadingSpinner.render()}
      </div>
    `;
  },
  afterRender: async () => {
    const container = document.getElementById('payment-container');
    const bookingDetails = JSON.parse(sessionStorage.getItem('bookingDetails'));

    if (!bookingDetails) {
      showToast('No booking details found. Redirecting to home.', 'error');
      router.navigate('/');
      return;
    }

    container.innerHTML = `
      <div class="auth-container">
        <h1>Confirm Your Booking</h1>
        <div class="booking-summary mb-2">
            <h3>Booking Summary</h3>
            <p><strong>Movie:</strong> ${bookingDetails.movieTitle}</p>
            <p><strong>Seats:</strong> ${bookingDetails.seats.join(', ')}</p>
            <p class="total">Total: $${bookingDetails.total.toFixed(2)}</p>
        </div>
        <form id="payment-form">
          <p class="text-center mb-1">This is a simulated payment.</p>
          <button type="submit" id="confirm-booking-btn">Confirm Booking</button>
        </form>
      </div>
    `;

    document.getElementById('payment-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('confirm-booking-btn');
        btn.disabled = true;
        btn.textContent = 'Processing...';

        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            showToast('You must be logged in to book.', 'error');
            router.navigate('/login');
            return;
        }

        const { error } = await supabase.from('bookings').insert({
            user_id: user.id,
            movie_id: bookingDetails.movieId,
            seats: bookingDetails.seats,
            amount: bookingDetails.total,
            show_time: new Date() // Using current time as placeholder
        });

        if (error) {
            showToast(`Booking failed: ${error.message}`, 'error');
            btn.disabled = false;
            btn.textContent = 'Confirm Booking';
        } else {
            showToast('Booking successful!', 'success');
            // We pass the details to the confirmation page
            sessionStorage.setItem('confirmationDetails', JSON.stringify(bookingDetails));
            router.navigate('/confirmation');
        }
    });
  },
};

export default PaymentPage;
