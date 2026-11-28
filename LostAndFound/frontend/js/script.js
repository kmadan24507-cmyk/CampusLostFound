// Shared helper functions (ES6 Module - Unit 3)

export async function getCurrentUser() {
  try {
    const response = await fetch('/api/auth/me', {
      credentials: 'same-origin'
    });
    const data = await response.json();
    if (data.authenticated) {
      return data.user;
    }
    return null;
  } catch (error) {
    console.error('Error checking session:', error);
    return null;
  }
}

export async function setupNavbar() {
  const authNav = document.getElementById('auth-nav');
  if (!authNav) return null;

  const user = await getCurrentUser();

  if (user) {
    let adminLink = '';
    if (user.role === 'admin') {
      adminLink = '<li><a href="admin.html">Admin</a></li>';
    }

    authNav.innerHTML =
      '<li><a href="dashboard.html">Dashboard</a></li>' +
      adminLink +
      '<li class="nav-user">Hi, ' + escapeHtml(user.name) + '</li>' +
      '<li><button id="logout-btn" class="btn btn-outline btn-sm" type="button">Logout</button></li>';

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', async function () {
        await fetch('/api/auth/logout', {
          method: 'POST',
          credentials: 'same-origin'
        });
        window.location.href = 'index.html';
      });
    }
  } else {
    authNav.innerHTML =
      '<li><a href="login.html">Login</a></li>' +
      '<li><a href="register.html" class="btn btn-primary btn-sm">Register</a></li>';
  }

  return user;
}

export function showAlert(elementId, message, type) {
  const box = document.getElementById(elementId);
  if (!box) return;
  box.textContent = message;
  box.className = 'alert alert-' + type + ' show';
}

export function clearAlert(elementId) {
  const box = document.getElementById(elementId);
  if (!box) return;
  box.textContent = '';
  box.className = 'alert';
}

export function formatDate(dateString) {
  if (!dateString) return 'N/A';
  const dateObj = new Date(dateString);
  return dateObj.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

export function escapeHtml(text) {
  if (!text) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function createItemCardHTML(item, showClaimButton) {
  const typeClass = item.type === 'Lost' ? 'badge-lost' : 'badge-found';
  const statusClass = 'badge-' + item.status.toLowerCase();

  let imageSection = '';
  if (item.imageUrl) {
    imageSection =
      '<img src="' +
      escapeHtml(item.imageUrl) +
      '" alt="' +
      escapeHtml(item.title) +
      '" class="item-image">';
  } else {
    imageSection =
      '<div class="item-placeholder">' + escapeHtml(item.category) + '</div>';
  }

  let claimButtonHTML = '';
  if (showClaimButton && item.status !== 'Resolved') {
    claimButtonHTML =
      '<button type="button" class="btn btn-primary btn-sm claim-btn" data-id="' +
      item._id +
      '" data-title="' +
      escapeHtml(item.title) +
      '">Submit Claim</button>';
  }

  return (
    '<article class="item-card">' +
    imageSection +
    '<div class="item-body">' +
    '<div class="badge-row">' +
    '<span class="badge ' + typeClass + '">' + escapeHtml(item.type) + '</span>' +
    '<span class="badge ' + statusClass + '">' + escapeHtml(item.status) + '</span>' +
    '</div>' +
    '<h3 class="item-title">' + escapeHtml(item.title) + '</h3>' +
    '<p class="item-desc">' + escapeHtml(item.description) + '</p>' +
    '<div class="item-meta">' +
    '<p><strong>Category:</strong> ' + escapeHtml(item.category) + '</p>' +
    '<p><strong>Location:</strong> ' + escapeHtml(item.location) + '</p>' +
    '<p><strong>Date:</strong> ' + formatDate(item.date) + '</p>' +
    '</div>' +
    claimButtonHTML +
    '</div>' +
    '</article>'
  );
}
