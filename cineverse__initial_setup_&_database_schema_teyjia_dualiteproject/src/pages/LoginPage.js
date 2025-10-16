import router from '../../main';
import { supabase } from '../supabaseClient';
import { showToast } from '../utils/toast';

const LoginPage = {
  render: () => {
    return `
      <div class="auth-container">
        <h1>Login to CineVerse</h1>
        <form id="login-form">
          <div class="form-group">
            <label for="email">Email</label>
            <input type="email" id="email" name="email" required>
          </div>
          <div class="form-group">
            <label for="password">Password</label>
            <input type="password" id="password" name="password" required>
          </div>
          <button type="submit" id="login-btn">Login</button>
        </form>
        <p>Don't have an account? <a href="/signup" data-navigo>Sign up</a></p>
      </div>
    `;
  },
  afterRender: () => {
    const form = document.getElementById('login-form');
    const loginBtn = document.getElementById('login-btn');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      loginBtn.disabled = true;
      loginBtn.textContent = 'Logging in...';

      const email = form.email.value;
      const password = form.password.value;

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        showToast(error.message, 'error');
        loginBtn.disabled = false;
        loginBtn.textContent = 'Login';
      } else {
        showToast('Successfully logged in!', 'success');
        router.navigate('/');
      }
    });
  },
};

export default LoginPage;
