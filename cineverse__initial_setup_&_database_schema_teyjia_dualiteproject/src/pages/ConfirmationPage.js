import router from '../../main';
import { jsPDF } from 'jspdf';

const ConfirmationPage = {
  render: async () => {
    const confirmationDetails = JSON.parse(sessionStorage.getItem('confirmationDetails'));

    if (!confirmationDetails) {
      return `
        <div class="container text-center">
          <h1>No booking to confirm.</h1>
          <a href="/" data-navigo class="btn mt-2">Go to Homepage</a>
        </div>
      `;
    }

    return `
      <div class="container text-center">
        <h1>Booking Confirmed!</h1>
        <p class="mb-2">Thank you for your purchase. Your tickets for <strong>${confirmationDetails.movieTitle}</strong> are confirmed.</p>
        
        <div class="auth-container" style="text-align: left;">
            <h3>Booking Details</h3>
            <p><strong>Movie:</strong> ${confirmationDetails.movieTitle}</p>
            <p><strong>Seats:</strong> ${confirmationDetails.seats.join(', ')}</p>
            <p class="total"><strong>Total Paid:</strong> $${confirmationDetails.total.toFixed(2)}</p>
        </div>

        <button id="download-ticket-btn" class="btn mt-2">Download Ticket (PDF)</button>
      </div>
    `;
  },
  afterRender: () => {
    const downloadBtn = document.getElementById('download-ticket-btn');
    if (!downloadBtn) return;
    
    downloadBtn.addEventListener('click', () => {
        const confirmationDetails = JSON.parse(sessionStorage.getItem('confirmationDetails'));
        if (!confirmationDetails) return;

        const doc = new jsPDF();
        
        doc.setFontSize(22);
        doc.text("CineVerse Ticket", 20, 20);
        
        doc.setFontSize(16);
        doc.text("Booking Confirmation", 20, 30);
        
        doc.setFontSize(12);
        doc.text(`Movie: ${confirmationDetails.movieTitle}`, 20, 50);
        doc.text(`Seats: ${confirmationDetails.seats.join(', ')}`, 20, 60);
        doc.text(`Total Paid: $${confirmationDetails.total.toFixed(2)}`, 20, 70);
        
        doc.text("Thank you for booking with us!", 20, 90);
        
        doc.save(`CineVerse-Ticket-${confirmationDetails.movieTitle.replace(/\s/g, '-')}.pdf`);
    });

    // Clean up session storage after displaying the page
    sessionStorage.removeItem('bookingDetails');
    // We can keep confirmationDetails for a bit in case they want to download again
  },
};

export default ConfirmationPage;
