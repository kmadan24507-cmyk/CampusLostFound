import { setupNavbar, showAlert, formatDate, escapeHtml } from './script.js';

document.addEventListener('DOMContentLoaded', async function () {
  const user = await setupNavbar();

  // Check if we are on the Student Dashboard page
  const myItemsBody = document.getElementById('my-items-body');
  if (myItemsBody) {
    if (!user) {
      window.location.href = 'login.html';
      return;
    }
    document.getElementById('user-welcome').textContent =
      'Welcome, ' + user.name + ' (' + user.email + ')';
    await loadUserDashboard();
  }

  // Check if we are on the Admin Dashboard page
  const adminClaimsBody = document.getElementById('admin-claims-body');
  if (adminClaimsBody) {
    if (!user || user.role !== 'admin') {
      showAlert('admin-alert', 'Access denied. Admin login required.', 'error');
      setTimeout(function () {
        window.location.href = 'login.html';
      }, 1200);
      return;
    }
    await loadAdminDashboard();
  }
});

/* ================= USER DASHBOARD ================= */
async function loadUserDashboard() {
  await loadMyItems();
  await loadMyClaims();
}

async function loadMyItems() {
  const tbody = document.getElementById('my-items-body');
  try {
    const response = await fetch('/api/items/my', { credentials: 'same-origin' });
    const data = await response.json();

    if (!data.success || data.items.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6">You have not reported any items yet.</td></tr>';
      return;
    }

    let html = '';
    for (let i = 0; i < data.items.length; i++) {
      const item = data.items[i];
      const statusClass = 'badge-' + item.status.toLowerCase();
      html +=
        '<tr>' +
        '<td>' + escapeHtml(item.title) + '</td>' +
        '<td>' + escapeHtml(item.type) + '</td>' +
        '<td>' + escapeHtml(item.location) + '</td>' +
        '<td>' + formatDate(item.date) + '</td>' +
        '<td><span class="badge ' + statusClass + '">' + escapeHtml(item.status) + '</span></td>' +
        '<td class="table-actions">' +
        '<button class="btn btn-success btn-sm resolve-item-btn" data-id="' + item._id + '">Mark Resolved</button>' +
        '<button class="btn btn-danger btn-sm delete-item-btn" data-id="' + item._id + '">Delete</button>' +
        '</td>' +
        '</tr>';
    }
    tbody.innerHTML = html;

    // Attach resolve handlers
    const resolveBtns = document.querySelectorAll('.resolve-item-btn');
    for (let i = 0; i < resolveBtns.length; i++) {
      resolveBtns[i].addEventListener('click', async function () {
        const id = this.getAttribute('data-id');
        await fetch('/api/items/' + id, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ status: 'Resolved' })
        });
        showAlert('dashboard-alert', 'Item marked as Resolved.', 'success');
        loadMyItems();
      });
    }

    // Attach delete handlers
    const deleteBtns = document.querySelectorAll('.delete-item-btn');
    for (let i = 0; i < deleteBtns.length; i++) {
      deleteBtns[i].addEventListener('click', async function () {
        const id = this.getAttribute('data-id');
        if (!confirm('Delete this item listing?')) return;
        await fetch('/api/items/' + id, {
          method: 'DELETE',
          credentials: 'same-origin'
        });
        showAlert('dashboard-alert', 'Item deleted.', 'success');
        loadMyItems();
      });
    }
  } catch (error) {
    tbody.innerHTML = '<tr><td colspan="6">Error loading your items.</td></tr>';
  }
}

async function loadMyClaims() {
  const tbody = document.getElementById('my-claims-body');
  try {
    const response = await fetch('/api/claims/my', { credentials: 'same-origin' });
    const data = await response.json();

    if (!data.success || data.claims.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5">You have not submitted any claims yet.</td></tr>';
      return;
    }

    let html = '';
    for (let i = 0; i < data.claims.length; i++) {
      const claim = data.claims[i];
      const itemTitle = claim.item ? claim.item.title : 'Deleted Item';
      const statusClass = 'badge-' + claim.status.toLowerCase();
      html +=
        '<tr>' +
        '<td>' + escapeHtml(itemTitle) + '</td>' +
        '<td>' + escapeHtml(claim.proofDescription) + '</td>' +
        '<td><span class="badge ' + statusClass + '">' + escapeHtml(claim.status) + '</span></td>' +
        '<td>' + escapeHtml(claim.adminNote || '-') + '</td>' +
        '<td><button class="btn btn-danger btn-sm cancel-claim-btn" data-id="' + claim._id + '">Cancel</button></td>' +
        '</tr>';
    }
    tbody.innerHTML = html;

    const cancelBtns = document.querySelectorAll('.cancel-claim-btn');
    for (let i = 0; i < cancelBtns.length; i++) {
      cancelBtns[i].addEventListener('click', async function () {
        const id = this.getAttribute('data-id');
        if (!confirm('Cancel this claim?')) return;
        await fetch('/api/claims/' + id, {
          method: 'DELETE',
          credentials: 'same-origin'
        });
        showAlert('dashboard-alert', 'Claim cancelled.', 'success');
        loadMyClaims();
      });
    }
  } catch (error) {
    tbody.innerHTML = '<tr><td colspan="5">Error loading your claims.</td></tr>';
  }
}

/* ================= ADMIN DASHBOARD ================= */
async function loadAdminDashboard() {
  await loadAdminStats();
  await loadAdminClaims();
  await loadAdminItems();
}

async function loadAdminStats() {
  try {
    const response = await fetch('/api/admin/stats', { credentials: 'same-origin' });
    const data = await response.json();
    if (!data.success) return;

    const s = data.stats;
    document.getElementById('admin-total-items').textContent = s.totalItems;
    document.getElementById('admin-open-items').textContent = s.openItems;
    document.getElementById('admin-pending-claims').textContent = s.pendingClaims;
    document.getElementById('admin-resolved-items').textContent = s.resolvedItems;
    document.getElementById('admin-total-users').textContent = s.totalUsers;
  } catch (error) {
    console.error('Error loading stats:', error);
  }
}

async function loadAdminClaims() {
  const tbody = document.getElementById('admin-claims-body');
  try {
    const response = await fetch('/api/admin/claims', { credentials: 'same-origin' });
    const data = await response.json();

    if (!data.success || data.claims.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6">No claims found.</td></tr>';
      return;
    }

    let html = '';
    for (let i = 0; i < data.claims.length; i++) {
      const claim = data.claims[i];
      const itemTitle = claim.item ? claim.item.title : 'Deleted Item';
      const claimantName = claim.claimant ? claim.claimant.name : 'Unknown';
      const statusClass = 'badge-' + claim.status.toLowerCase();

      html +=
        '<tr>' +
        '<td>' + escapeHtml(itemTitle) + '</td>' +
        '<td>' + escapeHtml(claimantName) + '</td>' +
        '<td>' + escapeHtml(claim.proofDescription) + '</td>' +
        '<td>' + escapeHtml(claim.contactInfo) + '</td>' +
        '<td><span class="badge ' + statusClass + '">' + escapeHtml(claim.status) + '</span></td>' +
        '<td class="table-actions">' +
        '<button class="btn btn-success btn-sm approve-claim-btn" data-id="' + claim._id + '">Approve</button>' +
        '<button class="btn btn-danger btn-sm reject-claim-btn" data-id="' + claim._id + '">Reject</button>' +
        '</td>' +
        '</tr>';
    }
    tbody.innerHTML = html;

    const approveBtns = document.querySelectorAll('.approve-claim-btn');
    for (let i = 0; i < approveBtns.length; i++) {
      approveBtns[i].addEventListener('click', async function () {
        const id = this.getAttribute('data-id');
        await updateClaimDecision(id, 'Approved', 'Claim verified and approved by admin.');
      });
    }

    const rejectBtns = document.querySelectorAll('.reject-claim-btn');
    for (let i = 0; i < rejectBtns.length; i++) {
      rejectBtns[i].addEventListener('click', async function () {
        const id = this.getAttribute('data-id');
        await updateClaimDecision(id, 'Rejected', 'Insufficient proof provided.');
      });
    }
  } catch (error) {
    tbody.innerHTML = '<tr><td colspan="6">Error loading claims.</td></tr>';
  }
}

async function updateClaimDecision(claimId, status, adminNote) {
  await fetch('/api/admin/claims/' + claimId, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify({ status: status, adminNote: adminNote })
  });
  showAlert('admin-alert', 'Claim ' + status + '.', 'success');
  await loadAdminDashboard();
}

async function loadAdminItems() {
  const tbody = document.getElementById('admin-items-body');
  try {
    const response = await fetch('/api/items');
    const data = await response.json();

    if (!data.success || data.items.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6">No items found.</td></tr>';
      return;
    }

    let html = '';
    for (let i = 0; i < data.items.length; i++) {
      const item = data.items[i];
      const statusClass = 'badge-' + item.status.toLowerCase();

      html +=
        '<tr>' +
        '<td>' + escapeHtml(item.title) + '</td>' +
        '<td>' + escapeHtml(item.type) + '</td>' +
        '<td>' + escapeHtml(item.category) + '</td>' +
        '<td>' + escapeHtml(item.location) + '</td>' +
        '<td><span class="badge ' + statusClass + '">' + escapeHtml(item.status) + '</span></td>' +
        '<td class="table-actions">' +
        '<select class="admin-status-select" data-id="' + item._id + '">' +
        '<option value="Open"' + (item.status === 'Open' ? ' selected' : '') + '>Open</option>' +
        '<option value="Claimed"' + (item.status === 'Claimed' ? ' selected' : '') + '>Claimed</option>' +
        '<option value="Resolved"' + (item.status === 'Resolved' ? ' selected' : '') + '>Resolved</option>' +
        '</select>' +
        '<button class="btn btn-danger btn-sm admin-delete-item" data-id="' + item._id + '">Delete</button>' +
        '</td>' +
        '</tr>';
    }
    tbody.innerHTML = html;

    const statusSelects = document.querySelectorAll('.admin-status-select');
    for (let i = 0; i < statusSelects.length; i++) {
      statusSelects[i].addEventListener('change', async function () {
        const id = this.getAttribute('data-id');
        const newStatus = this.value;
        await fetch('/api/admin/items/' + id + '/status', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ status: newStatus })
        });
        showAlert('admin-alert', 'Item status updated to ' + newStatus + '.', 'success');
        await loadAdminStats();
        await loadAdminItems();
      });
    }

    const deleteBtns = document.querySelectorAll('.admin-delete-item');
    for (let i = 0; i < deleteBtns.length; i++) {
      deleteBtns[i].addEventListener('click', async function () {
        const id = this.getAttribute('data-id');
        if (!confirm('Permanently delete this item?')) return;
        await fetch('/api/items/' + id, {
          method: 'DELETE',
          credentials: 'same-origin'
        });
        showAlert('admin-alert', 'Item deleted.', 'success');
        await loadAdminDashboard();
      });
    }
  } catch (error) {
    tbody.innerHTML = '<tr><td colspan="6">Error loading items.</td></tr>';
  }
}
