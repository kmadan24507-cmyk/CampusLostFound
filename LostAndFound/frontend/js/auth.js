import { setupNavbar, showAlert } from './script.js';

document.addEventListener('DOMContentLoaded', async function () {
  await setupNavbar();

  // Handle Login Form
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async function (event) {
      event.preventDefault();

      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;

      try {
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ email: email, password: password })
        });

        const data = await response.json();

        if (!response.ok) {
          showAlert('auth-alert', data.message || 'Login failed.', 'error');
          return;
        }

        showAlert('auth-alert', 'Login successful! Redirecting...', 'success');

        if (data.user.role === 'admin') {
          window.location.href = 'admin.html';
        } else {
          window.location.href = 'dashboard.html';
        }
      } catch (error) {
        showAlert('auth-alert', 'Network error. Please try again.', 'error');
      }
    });
  }

  // Handle Registration Form
  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', async function (event) {
      event.preventDefault();

      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim();
      const studentId = document.getElementById('studentId').value.trim();
      const phone = document.getElementById('phone').value.trim();
      const password = document.getElementById('password').value;
      const confirmPassword = document.getElementById('confirmPassword').value;

      if (password !== confirmPassword) {
        showAlert('auth-alert', 'Passwords do not match.', 'error');
        return;
      }

      try {
        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({
            name: name,
            email: email,
            studentId: studentId,
            phone: phone,
            password: password
          })
        });

        const data = await response.json();

        if (!response.ok) {
          showAlert('auth-alert', data.message || 'Registration failed.', 'error');
          return;
        }

        showAlert('auth-alert', 'Account created! Redirecting to dashboard...', 'success');
        window.location.href = 'dashboard.html';
      } catch (error) {
        showAlert('auth-alert', 'Network error. Please try again.', 'error');
      }
    });
  }
});
