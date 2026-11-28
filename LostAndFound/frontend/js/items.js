import { setupNavbar, showAlert, createItemCardHTML, escapeHtml } from './script.js';

document.addEventListener('DOMContentLoaded', async function () {
  const currentUser = await setupNavbar();

  // 1. Home Page Logic (recent items + quick stats + quick search)
  const recentGrid = document.getElementById('recent-items-grid');
  if (recentGrid) {
    loadHomePageItems();

    const heroSearchForm = document.getElementById('hero-search-form');
    if (heroSearchForm) {
      heroSearchForm.addEventListener('submit', function (event) {
        event.preventDefault();
        const query = document.getElementById('hero-keyword').value.trim();
        window.location.href = 'search.html?keyword=' + encodeURIComponent(query);
      });
    }
  }

  // 2. Report Lost or Report Found Form Logic
  const reportForm = document.getElementById('report-item-form');
  if (reportForm) {
    if (!currentUser) {
      showAlert(
        'report-alert',
        'You must be logged in to report an item. Please login first.',
        'error'
      );
      const submitBtn = reportForm.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;
      return;
    }

    reportForm.addEventListener('submit', async function (event) {
      event.preventDefault();

      const formData = new FormData(reportForm);

      try {
        const response = await fetch('/api/items', {
          method: 'POST',
          credentials: 'same-origin',
          body: formData
        });

        const data = await response.json();

        if (!response.ok) {
          showAlert('report-alert', data.message || 'Failed to submit item.', 'error');
          return;
        }

        showAlert('report-alert', data.message, 'success');
        reportForm.reset();

        // Custom Feature: Display Duplicate / Potential Match Alert
        const matchBox = document.getElementById('match-alert-box');
        if (matchBox && data.potentialMatches && data.potentialMatches.length > 0) {
          let html = '<strong>Possible Matching Items Already Listed:</strong><ul>';
          for (let i = 0; i < data.potentialMatches.length; i++) {
            const m = data.potentialMatches[i];
            html +=
              '<li>' +
              escapeHtml(m.type) +
              ': ' +
              escapeHtml(m.title) +
              ' (' +
              escapeHtml(m.location) +
              ')</li>';
          }
          html += '</ul><p><a href="search.html">View all listings to check or submit a claim.</a></p>';
          matchBox.innerHTML = html;
          matchBox.className = 'alert alert-info show';
        }
      } catch (error) {
        showAlert('report-alert', 'Network error while submitting report.', 'error');
      }
    });
  }
});

async function loadHomePageItems() {
  const recentGrid = document.getElementById('recent-items-grid');
  try {
    const response = await fetch('/api/items?sort=date_desc');
    const data = await response.json();

    if (!data.success) {
      recentGrid.innerHTML = '<div class="empty-state">Unable to load items.</div>';
      return;
    }

    const items = data.items;

    // Update simple statistics using basic loops
    let lostCount = 0;
    let foundCount = 0;
    let resolvedCount = 0;

    for (let i = 0; i < items.length; i++) {
      if (items[i].type === 'Lost') lostCount++;
      if (items[i].type === 'Found') foundCount++;
      if (items[i].status === 'Resolved') resolvedCount++;
    }

    const totalEl = document.getElementById('stat-total');
    const lostEl = document.getElementById('stat-lost');
    const foundEl = document.getElementById('stat-found');
    const resolvedEl = document.getElementById('stat-resolved');

    if (totalEl) totalEl.textContent = items.length;
    if (lostEl) lostEl.textContent = lostCount;
    if (foundEl) foundEl.textContent = foundCount;
    if (resolvedEl) resolvedEl.textContent = resolvedCount;

    if (items.length === 0) {
      recentGrid.innerHTML = '<div class="empty-state">No items reported yet.</div>';
      return;
    }

    // Show the 6 most recent items on the home page
    let html = '';
    const limit = items.length < 6 ? items.length : 6;
    for (let i = 0; i < limit; i++) {
      html += createItemCardHTML(items[i], false);
    }
    recentGrid.innerHTML = html;
  } catch (error) {
    recentGrid.innerHTML = '<div class="empty-state">Error loading recent items.</div>';
  }
}
