import { setupNavbar, showAlert, clearAlert, createItemCardHTML } from './script.js';

let currentUser = null;

document.addEventListener('DOMContentLoaded', async function () {
  currentUser = await setupNavbar();

  // Read keyword from URL if redirected from Home Page
  const params = new URLSearchParams(window.location.search);
  const initialKeyword = params.get('keyword');
  if (initialKeyword) {
    document.getElementById('filter-keyword').value = initialKeyword;
  }

  // Load items initially
  await loadFilteredItems();

  // Filter form submit
  const filterForm = document.getElementById('filter-form');
  filterForm.addEventListener('submit', function (event) {
    event.preventDefault();
    loadFilteredItems();
  });

  // Reset button
  const resetBtn = document.getElementById('reset-filters');
  resetBtn.addEventListener('click', function () {
    filterForm.reset();
    loadFilteredItems();
  });

  // Claim modal controls
  const modal = document.getElementById('claim-modal');
  const closeModalBtn = document.getElementById('close-modal-btn');
  const claimForm = document.getElementById('claim-form');

  closeModalBtn.addEventListener('click', function () {
    modal.classList.remove('open');
  });

  claimForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    const itemId = document.getElementById('claim-item-id').value;
    const proofDescription = document.getElementById('claim-proof').value.trim();
    const contactInfo = document.getElementById('claim-contact').value.trim();

    try {
      const response = await fetch('/api/claims', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          itemId: itemId,
          proofDescription: proofDescription,
          contactInfo: contactInfo
        })
      });

      const data = await response.json();

      if (!response.ok) {
        showAlert('claim-modal-alert', data.message || 'Could not submit claim.', 'error');
        return;
      }

      showAlert('search-alert', data.message, 'success');
      claimForm.reset();
      modal.classList.remove('open');
    } catch (error) {
      showAlert('claim-modal-alert', 'Network error while submitting claim.', 'error');
    }
  });
});

async function loadFilteredItems() {
  const resultsGrid = document.getElementById('search-results-grid');
  const countEl = document.getElementById('results-count');

  const keyword = document.getElementById('filter-keyword').value.trim();
  const type = document.getElementById('filter-type').value;
  const category = document.getElementById('filter-category').value;
  const location = document.getElementById('filter-location').value;
  const sort = document.getElementById('filter-sort').value;

  const queryParams = new URLSearchParams();
  if (keyword) queryParams.append('keyword', keyword);
  if (type !== 'All') queryParams.append('type', type);
  if (category !== 'All') queryParams.append('category', category);
  if (location !== 'All') queryParams.append('location', location);
  if (sort) queryParams.append('sort', sort);

  try {
    const response = await fetch('/api/items?' + queryParams.toString());
    const data = await response.json();

    if (!data.success) {
      resultsGrid.innerHTML = '<div class="empty-state">Error fetching listings.</div>';
      return;
    }

    const items = data.items;
    countEl.textContent = 'Showing ' + items.length + ' item(s)';

    if (items.length === 0) {
      resultsGrid.innerHTML =
        '<div class="empty-state">No matching items found. Try changing your filters.</div>';
      return;
    }

    let html = '';
    for (let i = 0; i < items.length; i++) {
      html += createItemCardHTML(items[i], true);
    }
    resultsGrid.innerHTML = html;

    // Attach click listeners to every Claim button
    const claimButtons = document.querySelectorAll('.claim-btn');
    for (let i = 0; i < claimButtons.length; i++) {
      claimButtons[i].addEventListener('click', function () {
        if (!currentUser) {
          showAlert('search-alert', 'Please log in first to submit a claim.', 'error');
          return;
        }
        const itemId = this.getAttribute('data-id');
        const itemTitle = this.getAttribute('data-title');
        openClaimModal(itemId, itemTitle);
      });
    }
  } catch (error) {
    resultsGrid.innerHTML = '<div class="empty-state">Network error loading items.</div>';
  }
}

function openClaimModal(itemId, itemTitle) {
  clearAlert('claim-modal-alert');
  document.getElementById('claim-item-id').value = itemId;
  document.getElementById('claim-item-title').textContent = itemTitle;
  document.getElementById('claim-modal').classList.add('open');
}
