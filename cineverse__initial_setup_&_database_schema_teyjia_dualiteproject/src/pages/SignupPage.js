import router from '../../main';
import { supabase } from '../supabaseClient';
import { showToast } from '../utils/toast';

const SignupPage = {
  render: () => {
    return `
      <div class="auth-container">
        <h1>Create Your Account</h1>
        <form id="signup-form">
          <div class="form-group">
            <label for="name">Full Name</label>
            <input type="text" id="name" name="name" required>
          </div>
          <div class="form-group">
            <label for="email">Email</label>
            <input type="email" id="email" name="email" required>
          </div>
          <div class="form-group">
            <label for="password">Password (min. 6 characters)</label>
            <input type="password" id="password" name="password" required minlength="6">
          </div>
          <button type="submit" id="signup-btn">Sign Up</button>
        </form>
        <p>Already have an account? <a href="/login" data-navigo>Log in</a></p>
      </div>
    `;
  },
  afterRender: () => {
    const form = document.getElementById('signup-form');
    const signupBtn = document.getElementById('signup-btn');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      signupBtn.disabled = true;
      signupBtn.textContent = 'Signing up...';

      const name = form.name.value;
      const email = form.email.value;
      const password = form.password.value;

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: name,
          },
          emailRedirectTo: `${window.location.origin}/login`
        },
      });

      if (error) {
        showToast(error.message, 'error');
        signupBtn.disabled = false;
        signupBtn.textContent = 'Sign Up';
      } else if (data.user && data.user.identities && data.user.identities.length === 0) {
        showToast('User with this email already exists.', 'error');
        signupBtn.disabled = false;
        signupBtn.textContent = 'Sign Up';
      }
      else {
        showToast('Signup successful! Please check your email to verify your account.', 'success');
        router.navigate('/login');
      }
    });
  },
};

export default SignupPage;
