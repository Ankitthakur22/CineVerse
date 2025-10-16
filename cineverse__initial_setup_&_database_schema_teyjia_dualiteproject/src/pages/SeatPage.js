import router from '../../main';
import { supabase } from '../supabaseClient';
import { showToast } from '../utils/toast';
import LoadingSpinner from '../components/LoadingSpinner';

const SeatPage = (movieId) => {
  let selectedSeats = [];
  let movieData = null;

  const updateSummary = () => {
    const summaryEl = document.getElementById('booking-summary');
    if (!summaryEl || !movieData) return;

    const seatCount = selectedSeats.length;
    const total = seatCount * movieData.price;

    const selectedSeatsString = selectedSeats.length > 0 ? selectedSeats.join(', ') : 'None';

    summaryEl.innerHTML = `
      <h3>Booking Summary</h3>
      <p>Movie: ${movieData.title}</p>
      <p>Selected Seats: <span class="selected-seats-list">${selectedSeatsString}</span></p>
      <p class="total">Total: $${total.toFixed(2)}</p>
      <button id="proceed-btn" class="btn mt-1" ${seatCount === 0 ? 'disabled' : ''}>Proceed to Payment</button>
    `;

    if (seatCount > 0) {
      document.getElementById('proceed-btn').addEventListener('click', proceedToPayment);
    }
  };

  const handleSeatClick = (e) => {
    const seat = e.currentTarget;
    if (seat.classList.contains('booked')) return;

    const seatId = seat.dataset.id;
    const isSelected = seat.classList.toggle('selected');

    if (isSelected) {
      selectedSeats.push(seatId);
    } else {
      selectedSeats = selectedSeats.filter(s => s !== seatId);
    }
    selectedSeats.sort();
    updateSummary();
  };
  
  const proceedToPayment = () => {
    if (selectedSeats.length === 0) {
        showToast('Please select at least one seat.', 'error');
        return;
    }
    const bookingDetails = {
        movieId: movieId,
        movieTitle: movieData.title,
        seats: selectedSeats,
        price: movieData.price,
        total: selectedSeats.length * movieData.price,
    };
    sessionStorage.setItem('bookingDetails', JSON.stringify(bookingDetails));
    router.navigate('/payment');
  };

  return {
    render: async () => {
      return `
        <div class="container" id="seat-selection-container">
          ${LoadingSpinner.render()}
        </div>
      `;
    },
    afterRender: async () => {
      const container = document.getElementById('seat-selection-container');
      
      try {
        const [movieRes, bookingsRes] = await Promise.all([
            supabase.from('movies').select('title, price').eq('id', movieId).single(),
            supabase.from('bookings').select('seats').eq('movie_id', movieId)
        ]);

        if (movieRes.error) throw movieRes.error;
        if (bookingsRes.error) throw bookingsRes.error;

        movieData = movieRes.data;
        const bookedSeats = new Set(bookingsRes.data.flatMap(b => b.seats));

        const ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
        const COLS = 12;

        let seatMapHtml = `
          <div class="seat-selection-page">
            <h1 class="mb-2">Select Your Seats for ${movieData.title}</h1>
            <div class="screen"></div>
            <div class="seat-map">
        `;
        
        ROWS.forEach(row => {
            seatMapHtml += `<div class="seat-row">`;
            for (let i = 1; i <= COLS; i++) {
                const seatId = `${row}${i}`;
                const isBooked = bookedSeats.has(seatId);
                seatMapHtml += `<div class="seat ${isBooked ? 'booked' : 'available'}" data-id="${seatId}"></div>`;
            }
            seatMapHtml += `</div>`;
        });

        seatMapHtml += `
            </div>
            <ul class="legend">
              <li class="legend-item"><div class="seat available"></div> Available</li>
              <li class="legend-item"><div class="seat selected"></div> Selected</li>
              <li class="legend-item"><div class="seat booked"></div> Booked</li>
            </ul>
            <div id="booking-summary" class="booking-summary"></div>
          </div>
        `;
        
        container.innerHTML = seatMapHtml;

        document.querySelectorAll('.seat.available').forEach(seat => {
            seat.addEventListener('click', handleSeatClick);
        });

        updateSummary();

      } catch (error) {
        showToast('Could not load seat map.', 'error');
        container.innerHTML = `<p class="text-center error-message">Failed to load seat map. Please try again.</p>`;
        console.error('Error loading seat page:', error);
      }
    },
  };
};

export default SeatPage;
