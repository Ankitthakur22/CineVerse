import router from '../../main';
import { supabase } from '../supabaseClient';
import { showToast } from '../utils/toast';

const Header = {
  render: () => {
    return `
      <div class="header-container">
        <a href="/" data-navigo class="logo">CineVerse</a>
        <nav class="main-nav">
          <ul id="nav-links">
            <!-- Links will be dynamically inserted here -->
          </ul>
        </nav>
      </div>
    `;
  },
  afterRender: (user) => {
    const navLinks = document.getElementById('nav-links');
    if (user) {
      // User is logged in
      navLinks.innerHTML = `
        <li><a href="/" data-navigo>Home</a></li>
        <li><a href="/bookings" data-navigo>My Bookings</a></li>
        <li><span class="text-light">Hi, ${user.user_metadata.name || user.email}</span></li>
        <li><button id="logout-btn" class="btn-link">Logout</button></li>
      `;
      document.getElementById('logout-btn').addEventListener('click', async () => {
        const { error } = await supabase.auth.signOut();
        if (error) {
          showToast(`Logout failed: ${error.message}`, 'error');
        } else {
          showToast('You have been logged out.', 'success');
          router.navigate('/login');
        }
      });
    } else {
      // User is logged out
      navLinks.innerHTML = `
        <li><a href="/" data-navigo>Home</a></li>
        <li><a href="/login" data-navigo class="btn">Login</a></li>
        <li><a href="/signup" data-navigo>Sign Up</a></li>
      `;
    }

    router.updatePageLinks();
  },
};

export default Header;
