import Navigo from 'navigo';
import { createIcons, Facebook, Twitter, Instagram } from 'lucide';
import { supabase } from './src/supabaseClient';
import { showToast } from './src/utils/toast';

// Import Page Components
import HomePage from './src/pages/HomePage';
import MoviePage from './src/pages/MoviePage';
import SeatPage from './src/pages/SeatPage';
import PaymentPage from './src/pages/PaymentPage';
import ConfirmationPage from './src/pages/ConfirmationPage';
import LoginPage from './src/pages/LoginPage';
import SignupPage from './src/pages/SignupPage';
import BookingsPage from './src/pages/BookingsPage';
import NotFoundPage from './src/pages/NotFoundPage';

// Import Layout Components
import Header from './src/components/Header';
import Footer from './src/components/Footer';

const router = new Navigo('/');
export default router;

const app = document.getElementById('app');
const mainHeader = document.getElementById('main-header');
const mainFooter = document.getElementById('main-footer');

let currentUser = null;

const protectedRoutes = ['/seats', '/payment', '/confirmation', '/bookings'];

// Render layout
mainHeader.innerHTML = Header.render();
Header.afterRender(null); // Initial render for logged-out state
mainFooter.innerHTML = Footer.render();
createIcons({
  icons: {
    Facebook,
    Twitter,
    Instagram,
  },
});


const renderPage = async (page) => {
  app.innerHTML = await page.render();
  if (page.afterRender) {
    await page.afterRender();
  }
  router.updatePageLinks();
};

router
  .on({
    '/': () => renderPage(HomePage),
    '/movie/:id': ({ data }) => renderPage(MoviePage(data.id)),
    '/seats/:id': ({ data }) => renderPage(SeatPage(data.id)),
    '/payment': () => renderPage(PaymentPage),
    '/confirmation': () => renderPage(ConfirmationPage),
    '/login': () => renderPage(LoginPage),
    '/signup': () => renderPage(SignupPage),
    '/bookings': () => renderPage(BookingsPage),
  })
  .notFound(() => renderPage(NotFoundPage))
  .resolve();

// Handle auth state changes
supabase.auth.onAuthStateChange((event, session) => {
  currentUser = session?.user || null;
  Header.afterRender(currentUser); // Update header UI

  const currentPath = window.location.pathname;
  if (event === 'SIGNED_IN') {
    if (currentPath === '/login' || currentPath === '/signup') {
      router.navigate('/');
    }
  } else if (event === 'SIGNED_OUT') {
    // Only navigate if on a protected route
    if (protectedRoutes.some(route => currentPath.startsWith(route))) {
        router.navigate('/login');
    }
  }

  // Protect routes
  if (!currentUser && protectedRoutes.some(route => currentPath.startsWith(route))) {
    showToast('You must be logged in to access this page.', 'error');
    router.navigate('/login');
  }
});

// Initial check
supabase.auth.getSession().then(({ data: { session } }) => {
  currentUser = session?.user || null;
  Header.afterRender(currentUser);
  const currentPath = window.location.pathname;
  if (!currentUser && protectedRoutes.some(route => currentPath.startsWith(route))) {
    showToast('You must be logged in to access this page.', 'error');
    router.navigate('/login');
  }
});
