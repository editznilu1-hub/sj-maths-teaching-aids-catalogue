/* ==========================================================================
   SJ SCIENCE & MATHS INSTITUTION - SECURE AUTH & ADMIN CONTROLLER
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  setupNavigation();
  checkAdminNavState();
  // Ensure database syncs missing products (SJ-008 to SJ-011) into localStorage
  window.ProductStore.getAllProducts();
  renderAnnouncementsSlider();
  renderProductsCatalog();
  renderAdminProductsTable();
  renderAdminAnnouncementsTable();
  renderAdminBannersTable();
  setupCatalogFilters();
  initLinearSimCanvas();
  initParabolaSimCanvas();
  initHexagonSimCanvas();
  setupMobileQuickNavHighlight();
});

function forceSyncProducts() {
  if (typeof FIRESTORE_INITIAL_PRODUCTS !== 'undefined') {
    let current = window.ProductStore.getAllProducts();
    FIRESTORE_INITIAL_PRODUCTS.forEach(initP => {
      if (!current.some(p => p.productCode === initP.productCode || p.id === initP.id)) {
        current.push(initP);
      }
    });
    localStorage.setItem(window.ProductStore.productsKey, JSON.stringify(current));
    renderProductsCatalog();
    renderAdminProductsTable();
    alert('Products database synced! All 11 products are live in your browser.');
  }
}

/* Update Navbar Admin Button State */
function checkAdminNavState() {
  const container = document.getElementById('navActionsContainer');
  if (!container) return;

  const isLoggedIn = window.ProductStore.isAdminLoggedIn();

  container.innerHTML = `
    ${isLoggedIn ? `
      <button class="btn btn-primary btn-sm" onclick="openAdminPortal()">
        <i class="fa-solid fa-sliders"></i> Admin Dashboard
      </button>
      <button class="btn btn-outline btn-sm" onclick="handleAdminLogout()" title="Logout Admin Session" style="color: var(--brand-rose); border-color: rgba(244,63,94,0.4); padding: 6px 10px;">
        <i class="fa-solid fa-right-from-bracket"></i> Logout
      </button>
    ` : `
      <button class="btn btn-primary btn-sm" onclick="openAdminPortal()">
        <i class="fa-solid fa-user-shield"></i> Admin Login
      </button>
    `}
  `;
}

/* Hide Public Navbar, Mobile Menu & Footer on Admin Pages */
function hidePublicNavigation() {
  const header = document.getElementById('mainHeader');
  const footer = document.querySelector('.footer');
  const navMenu = document.getElementById('navMenu');
  const overlay = document.getElementById('mobileNavOverlay');

  if (header) header.style.display = 'none';
  if (footer) footer.style.display = 'none';
  if (navMenu) navMenu.classList.remove('active');
  if (overlay) overlay.classList.remove('active');
}

function showPublicNavigation() {
  const header = document.getElementById('mainHeader');
  const footer = document.querySelector('.footer');

  if (header) header.style.display = '';
  if (footer) footer.style.display = '';
}

/* Open Protected Admin Portal */
function openAdminPortal() {
  if (window.ProductStore.isAdminLoggedIn()) {
    hidePublicNavigation();
    document.getElementById('adminModal').classList.add('active');
  } else {
    document.getElementById('adminLoginModal').classList.add('active');
  }
}

function closeAdminLoginModal() {
  document.getElementById('adminLoginModal').classList.remove('active');
  if (!document.getElementById('adminModal').classList.contains('active')) {
    showPublicNavigation();
  }
}

function closeAdminModal() {
  document.getElementById('adminModal').classList.remove('active');
  showPublicNavigation();
}

function handleAdminLoginSubmit(e) {
  e.preventDefault();
  const u = document.getElementById('adminUsernameInput').value;
  const p = document.getElementById('adminPasswordInput').value;

  const res = window.ProductStore.loginAdmin(u, p);
  if (res.success) {
    closeAdminLoginModal();
    checkAdminNavState();
    hidePublicNavigation();
    document.getElementById('adminModal').classList.add('active');
  } else {
    alert('Invalid Admin Credentials! Default Username: admin, Password: admin123');
  }
}

function handleAdminLogout() {
  window.ProductStore.logoutAdmin();
  closeAdminModal();
  checkAdminNavState();
  showPublicNavigation();
  alert('Admin logged out successfully.');
}

function handleForgotPassword() {
  const email = prompt('Enter your registered Admin Email or Username:');
  if (email) {
    const res = window.ProductStore.resetAdminPassword(email);
    alert(res.message);
  }
}

function handleChangeAdminPasswordSubmit(e) {
  e.preventDefault();
  const p1 = document.getElementById('newAdminPassInput').value;
  const p2 = document.getElementById('confirmAdminPassInput').value;

  if (p1 !== p2) {
    alert('Passwords do not match!');
    return;
  }

  window.ProductStore.updateAdminPassword(p1);
  alert('Admin password updated successfully!');
  document.getElementById('newAdminPassInput').value = '';
  document.getElementById('confirmAdminPassInput').value = '';
}

/* Image File Upload & Live Preview Chooser with Format Validation & Canvas Compression */
function previewImageFile(e, previewImgId, inputUrlId, infoBadgeId) {
  const file = e.target.files[0];
  if (!file) return;

  // 1. Format Validation: JPG, JPEG, PNG, WebP only
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const extMatch = file.name.match(/\.(jpg|jpeg|png|webp)$/i);
  if (!allowedTypes.includes(file.type.toLowerCase()) && !extMatch) {
    alert('Invalid image format! Only JPG, JPEG, PNG, and WebP images are allowed.');
    e.target.value = '';
    return;
  }

  // 2. Pre-validation for raw file size (12MB max)
  if (file.size > 12 * 1024 * 1024) {
    alert('File is too large! Maximum raw upload size is 12 MB.');
    e.target.value = '';
    return;
  }

  const reader = new FileReader();
  reader.onload = function(evt) {
    const rawDataUrl = evt.target.result;
    compressAndOptimizeImageDataUrl(rawDataUrl, 1000, 0.78, function(optimizedDataUrl, sizeBytes, width, height, format) {
      const previewImg = document.getElementById(previewImgId);
      const inputUrl = document.getElementById(inputUrlId);
      if (previewImg) previewImg.src = optimizedDataUrl;
      if (inputUrl) inputUrl.value = optimizedDataUrl;

      if (infoBadgeId) {
        const badge = document.getElementById(infoBadgeId);
        if (badge) {
          const formatted = formatByteSize(sizeBytes);
          badge.innerHTML = `<i class="fa-solid fa-circle-check"></i> Optimized: ${formatted} (${width} × ${height} px — ${format.toUpperCase()})`;
          badge.style.display = 'block';
        }
      }
    });
  };
  reader.readAsDataURL(file);
}

function compressAndOptimizeImageDataUrl(rawDataUrl, maxDimension, initialQuality, callback) {
  if (!rawDataUrl.startsWith('data:image')) {
    callback(rawDataUrl, 0, 0, 0, 'original');
    return;
  }
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = function() {
    let width = img.width;
    let height = img.height;

    if (width > maxDimension || height > maxDimension) {
      if (width > height) {
        height = Math.round((height * maxDimension) / width);
        width = maxDimension;
      } else {
        width = Math.round((width * maxDimension) / height);
        height = maxDimension;
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      callback(rawDataUrl, 0, width, height, 'original');
      return;
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, width, height);

    let outputFormat = 'webp';
    let compressed = '';
    try {
      compressed = canvas.toDataURL('image/webp', initialQuality);
      if (!compressed.startsWith('data:image/webp')) {
        outputFormat = 'jpeg';
        compressed = canvas.toDataURL('image/jpeg', initialQuality);
      }
    } catch (e) {
      outputFormat = 'jpeg';
      compressed = canvas.toDataURL('image/jpeg', initialQuality);
    }

    let bytes = getBase64Bytes(compressed);
    let targetBytes = 350 * 1024;
    let currentQuality = initialQuality;

    while (bytes > targetBytes && currentQuality > 0.45) {
      currentQuality -= 0.08;
      compressed = canvas.toDataURL('image/' + outputFormat, currentQuality);
      bytes = getBase64Bytes(compressed);
    }

    callback(compressed, bytes, width, height, outputFormat);
  };
  img.onerror = function() { callback(rawDataUrl, 0, 0, 0, 'original'); };
  img.src = rawDataUrl;
}

function getBase64Bytes(dataUrl) {
  const base64Str = dataUrl.split(',')[1] || '';
  const padding = (base64Str.match(/=/g) || []).length;
  return Math.floor((base64Str.length * 3) / 4) - padding;
}

function formatByteSize(bytes) {
  if (bytes === 0) return '0 KB';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  if (i === 0) return bytes + ' Bytes';
  return (bytes / Math.pow(k, i)).toFixed(1) + ' ' + sizes[i];
}

function updatePreviewFromUrl(inputUrlId, previewImgId) {
  const val = document.getElementById(inputUrlId).value;
  if (val) {
    document.getElementById(previewImgId).src = val;
  }
}

/* Smooth Product Showcase Horizontal Scroll Controls */
function scrollProducts(dir) {
  const container = document.getElementById('productsGrid');
  if (container) {
    container.scrollBy({ left: dir * 330, behavior: 'smooth' });
  }
}

/* Render Institutional Announcements Carousel / Slider */
function renderAnnouncementsSlider() {
  const track = document.getElementById('announcementsTrack');
  if (!track) return;

  const list = window.ProductStore.getPublishedAnnouncements();
  track.innerHTML = '';

  list.forEach(a => {
    const card = document.createElement('div');
    card.className = 'anc-card';
    card.innerHTML = `
      <div class="anc-img-box">
        <img src="${a.image}" alt="${a.title}" class="anc-img">
        <div class="anc-date-badge"><i class="fa-regular fa-calendar-check"></i> ${a.date}</div>
      </div>
      <div class="anc-body">
        <h3 class="anc-title">${a.title}</h3>
        <p class="anc-desc">${a.shortDesc}</p>
        <button class="btn btn-outline btn-sm full-width" onclick="openPosterModal('${a.id}')">
          <i class="fa-solid fa-expand"></i> View Poster Details
        </button>
      </div>
    `;
    track.appendChild(card);
  });
}

function scrollAnnouncements(dir) {
  const track = document.getElementById('announcementsTrack');
  if (track) {
    track.scrollBy({ left: dir * 320, behavior: 'smooth' });
  }
}

/* Lightbox Poster Modal */
function openPosterModal(id) {
  const modal = document.getElementById('posterModal');
  const content = document.getElementById('posterModalContent');
  const a = window.ProductStore.getAllAnnouncements().find(item => item.id === id);

  if (!a) return;

  content.innerHTML = `
    <img src="${a.image}" alt="${a.title}" style="width: 100%; border-radius: 12px; margin-bottom: 16px; max-height: 70vh; object-fit: contain;">
    <h3 style="font-size: 1.25rem; margin-bottom: 6px;">${a.title}</h3>
    <p style="color: var(--brand-gold); font-weight: 700; font-size: 0.88rem; margin-bottom: 12px;">${a.date}</p>
    <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 20px;">${a.shortDesc}</p>
    <a href="https://wa.me/94789095038?text=Hello%20SJ%20Institution,%20I%20have%20an%20inquiry%20regarding%20${encodeURIComponent(a.title)}" target="_blank" class="btn btn-whatsapp full-width">
      <i class="fa-brands fa-whatsapp"></i> Contact via WhatsApp (078 9095038)
    </a>
  `;
  modal.classList.add('active');
}

function closePosterModal() {
  document.getElementById('posterModal').classList.remove('active');
}

/* Filter Store Catalog from Category Cards */
function filterCatalogFromCategory(catName) {
  const productsSection = document.getElementById('products');
  if (productsSection) {
    productsSection.scrollIntoView({ behavior: 'smooth' });
  }

  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(b => b.classList.remove('active'));

  if (catName === 'Graph Boards') {
    const btn = document.querySelector('.filter-btn[data-filter="graph"]');
    if (btn) btn.classList.add('active');
    renderProductsCatalog('graph');
  } else if (catName === 'Educational Geometry Boards') {
    const btn = document.querySelector('.filter-btn[data-filter="geometry"]');
    if (btn) btn.classList.add('active');
    renderProductsCatalog('geometry');
  }
}

/* Render Scrollable Products Container Cards */
function renderProductsCatalog(filter = 'all') {
  const container = document.getElementById('productsGrid');
  if (!container) return;

  const rawProducts = window.ProductStore.getAllProducts();
  const map = new Map();
  rawProducts.forEach(p => {
    const key = p.productCode || p.id || p.image || p.name;
    if (!map.has(key)) map.set(key, p);
  });
  const products = Array.from(map.values());
  container.innerHTML = '';

  let filtered = products;
  if (filter === 'featured') {
    filtered = products.filter(p => p.featured || p.bestSeller);
  } else if (filter === 'graph') {
    filtered = products.filter(p => p.category === 'Graph Boards');
  } else if (filter === 'geometry') {
    filtered = products.filter(p => p.category.includes('Geometry') || p.category.includes('Mathematics'));
  }

  filtered.forEach(product => {
    const card = document.createElement('article');
    card.className = 'product-card';

    let badgeHTML = '';
    if (product.featured && product.bestSeller) {
      badgeHTML = `<div class="product-badge badge-featured"><i class="fa-solid fa-star"></i> Featured & Best Seller</div>`;
    } else if (product.featured) {
      badgeHTML = `<div class="product-badge badge-featured"><i class="fa-solid fa-award"></i> Featured</div>`;
    } else if (product.newArrival) {
      badgeHTML = `<div class="product-badge badge-new"><i class="fa-solid fa-sparkles"></i> New Arrival</div>`;
    }

    const waLink = window.ProductStore.getWhatsAppOrderUrl(product.productCode);

    card.innerHTML = `
      ${badgeHTML}
      <div class="product-img-box">
        <img src="${product.image}" alt="${product.name}" class="product-img">
      </div>
      <div class="product-card-body">
        <div class="product-category-tag">${product.category}</div>
        <h3 class="product-name">${product.name}</h3>

        <div class="product-meta-row">
          <span class="price-tag-big">${product.priceFormatted}</span>
          <span class="stock-tag-sm">${product.stockStatus}</span>
        </div>

        <div class="product-card-actions">
          <button class="btn btn-outline btn-sm" onclick="openProductModal('${product.productCode}')">
            <i class="fa-solid fa-circle-info"></i> More Details
          </button>
          <a href="${waLink}" target="_blank" class="btn btn-whatsapp btn-sm">
            <i class="fa-brands fa-whatsapp"></i> WhatsApp
          </a>
        </div>
      </div>
    `;

    container.appendChild(card);
  });
}

/* Dedicated Product Details View */
function openProductModal(code) {
  const modal = document.getElementById('productModal');
  const modalBody = document.getElementById('modalBodyContent');
  const data = window.ProductStore.getProductByCode(code);

  if (!data) return;

  const waUrl = window.ProductStore.getWhatsAppOrderUrl(code);

  modalBody.innerHTML = `
    <div class="modal-product-layout">
      <div>
        <img src="${data.image}" alt="${data.name}" class="modal-product-img">
      </div>
      <div>
        <span class="product-category-tag">${data.category}</span>
        <h2 style="font-size: 1.8rem; margin-bottom: 8px;">${data.name}</h2>

        <div style="display: flex; gap: 14px; align-items: center; margin-bottom: 18px;">
          <span style="color: var(--brand-gold); font-weight: 800; font-size: 1.5rem;">${data.priceFormatted}</span>
          <span class="stock-tag-sm" style="font-size: 0.85rem; padding: 4px 12px;">${data.stockStatus}</span>
        </div>

        <h4 style="color: var(--brand-sky); margin-bottom: 6px;"><i class="fa-solid fa-align-left"></i> Full Description:</h4>
        <p style="color: var(--text-muted); font-size: 0.95rem; margin-bottom: 18px; line-height: 1.6;">${data.description}</p>

        ${data.learningPurpose ? `
          <h4 style="color: var(--brand-gold); margin-bottom: 6px;"><i class="fa-solid fa-graduation-cap"></i> Learning Purpose & Objective:</h4>
          <p style="color: var(--text-main); font-size: 0.92rem; margin-bottom: 18px; background: rgba(245,158,11,0.08); border-left: 3px solid var(--brand-gold); padding: 10px 14px; border-radius: 4px;">${data.learningPurpose}</p>
        ` : ''}

        ${data.features && data.features.length > 0 ? `
          <h4 style="color: var(--brand-emerald); margin-bottom: 6px;"><i class="fa-solid fa-list-check"></i> Key Specifications & Features:</h4>
          <ul style="margin-left: 20px; color: var(--text-muted); font-size: 0.9rem; margin-bottom: 20px;">
            ${data.features.map(f => `<li>${f}</li>`).join('')}
          </ul>
        ` : ''}

        <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border-color); border-radius: 12px; padding: 14px; margin-bottom: 22px;">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 0.88rem;">
            <div><span style="color: var(--text-muted);">Unique Product Code:</span> <br><strong style="color: var(--brand-gold); font-size: 1rem;">${data.productCode}</strong></div>
            <div><span style="color: var(--text-muted);">Availability:</span> <br><strong style="color: var(--brand-emerald);">${data.stockStatus}</strong></div>
            <div><span style="color: var(--text-muted);">Category:</span> <br><strong>${data.category}</strong></div>
            <div><span style="color: var(--text-muted);">Target Level:</span> <br><strong>${data.targetLevel || 'Mathematics & Science'}</strong></div>
          </div>
        </div>

        <a href="${waUrl}" target="_blank" class="btn btn-whatsapp full-width" style="padding: 14px; font-size: 1.05rem;">
          <i class="fa-brands fa-whatsapp"></i> Order via WhatsApp (${data.productCode})
        </a>
      </div>
    </div>
  `;

  modal.classList.add('active');
}

function closeProductModal() {
  document.getElementById('productModal').classList.remove('active');
}

/* Admin Dashboard Tables for Products, Announcements, and Advertisements */
function renderAdminProductsTable() {
  const tbody = document.getElementById('adminProductsTableBody');
  if (!tbody) return;

  const products = window.ProductStore.getAllProducts();
  tbody.innerHTML = '';

  products.forEach(p => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><img src="${p.image}" class="table-thumb" alt="${p.name}"></td>
      <td><strong>${p.productCode}</strong></td>
      <td><strong>${p.name}</strong><br><span style="font-size: 0.75rem; color: var(--text-muted);">${p.category}</span></td>
      <td><input type="number" value="${p.price}" style="width: 85px; background: #000; color: var(--brand-gold); border: 1px solid var(--border-color); font-weight: 700; padding: 4px; border-radius: 4px;" onchange="updateProductPriceAdmin('${p.productCode}', this.value)"></td>
      <td>
        <select style="background: #000; color: var(--brand-emerald); border: 1px solid var(--border-color); padding: 4px; border-radius: 4px;" onchange="updateProductStockAdmin('${p.productCode}', this.value)">
          <option value="In Stock" ${p.stockStatus === 'In Stock' ? 'selected' : ''}>In Stock</option>
          <option value="Out of Stock" ${p.stockStatus === 'Out of Stock' ? 'selected' : ''}>Out of Stock</option>
        </select>
      </td>
      <td>
        <button class="btn btn-sm ${p.featured ? 'btn-primary' : 'btn-outline'}" onclick="toggleFeaturedAdmin('${p.productCode}')" style="padding: 2px 6px; font-size: 0.72rem; margin-bottom: 2px;">Featured: ${p.featured ? 'Yes' : 'No'}</button>
        <button class="btn btn-sm ${p.bestSeller ? 'btn-primary' : 'btn-outline'}" onclick="toggleBestSellerAdmin('${p.productCode}')" style="padding: 2px 6px; font-size: 0.72rem;">BestSeller: ${p.bestSeller ? 'Yes' : 'No'}</button>
      </td>
      <td>
        <button class="btn btn-sm btn-outline" onclick="deleteProductAdmin('${p.productCode}')" style="color: var(--brand-rose); border-color: rgba(244,63,94,0.3);"><i class="fa-solid fa-trash"></i> Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function renderAdminAnnouncementsTable() {
  const tbody = document.getElementById('adminAnnouncementsTableBody');
  if (!tbody) return;

  const list = window.ProductStore.getAllAnnouncements();
  tbody.innerHTML = '';

  list.forEach(a => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><img src="${a.image}" class="table-thumb" alt="${a.title}"></td>
      <td><strong>${a.title}</strong><br><span style="font-size: 0.75rem; color: var(--text-muted);">${a.shortDesc}</span></td>
      <td>${a.date}</td>
      <td>
        <button class="btn btn-sm ${a.published ? 'btn-primary' : 'btn-outline'}" onclick="togglePublishAncAdmin('${a.id}')" style="padding: 3px 8px; font-size: 0.75rem;">
          ${a.published ? 'Published' : 'Unpublished'}
        </button>
      </td>
      <td>
        <button class="btn btn-sm btn-outline" onclick="deleteAncAdmin('${a.id}')" style="color: var(--brand-rose); border-color: rgba(244,63,94,0.3);">
          <i class="fa-solid fa-trash"></i> Delete
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function renderAdminBannersTable() {
  const tbody = document.getElementById('adminBannersTableBody');
  if (!tbody) return;
  const banners = window.ProductStore.getAllBanners();
  tbody.innerHTML = '';
  banners.forEach(b => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><img src="${b.image}" class="table-thumb" alt="${b.title}"></td>
      <td><strong>${b.title}</strong></td>
      <td><span class="badge-tag promo">${b.tag}</span></td>
      <td>${b.contactNumber}</td>
      <td><button class="btn btn-sm btn-outline" onclick="deleteBannerAdmin('${b.id}')" style="color: var(--brand-rose);"><i class="fa-solid fa-trash"></i> Delete</button></td>
    `;
    tbody.appendChild(tr);
  });
}

function updateProductPriceAdmin(code, val) { window.ProductStore.updateProduct(code, { price: Number(val) }); renderProductsCatalog(); }
function updateProductStockAdmin(code, val) { window.ProductStore.updateProduct(code, { stockStatus: val }); renderProductsCatalog(); }
function toggleFeaturedAdmin(code) { window.ProductStore.toggleFeatured(code); renderProductsCatalog(); renderAdminProductsTable(); }
function toggleBestSellerAdmin(code) { window.ProductStore.toggleBestSeller(code); renderProductsCatalog(); renderAdminProductsTable(); }
function deleteProductAdmin(code) { if (confirm(`Delete product ${code}?`)) { window.ProductStore.deleteProduct(code); renderProductsCatalog(); renderAdminProductsTable(); } }

function togglePublishAncAdmin(id) { window.ProductStore.togglePublishAnnouncement(id); renderAnnouncementsSlider(); renderAdminAnnouncementsTable(); }
function deleteAncAdmin(id) { if (confirm('Delete announcement?')) { window.ProductStore.deleteAnnouncement(id); renderAnnouncementsSlider(); renderAdminAnnouncementsTable(); } }
function deleteBannerAdmin(id) { if (confirm('Delete promotional banner?')) { window.ProductStore.deleteBanner(id); renderAdminBannersTable(); } }

function switchAdminTab(tabName) {
  document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.admin-pane').forEach(p => p.classList.remove('active'));

  if (tabName === 'productsTable') {
    document.querySelectorAll('.admin-tab')[0].classList.add('active');
    document.getElementById('adminPaneProductsTable').classList.add('active');
    renderAdminProductsTable();
  } else if (tabName === 'announcementsTable') {
    document.querySelectorAll('.admin-tab')[1].classList.add('active');
    document.getElementById('adminPaneAnnouncementsTable').classList.add('active');
    renderAdminAnnouncementsTable();
  } else if (tabName === 'bannersTable') {
    document.querySelectorAll('.admin-tab')[2].classList.add('active');
    document.getElementById('adminPaneBannersTable').classList.add('active');
    renderAdminBannersTable();
  } else if (tabName === 'newProduct') {
    document.querySelectorAll('.admin-tab')[3].classList.add('active');
    document.getElementById('adminPaneNewProduct').classList.add('active');
  } else if (tabName === 'newAnnouncement') {
    document.querySelectorAll('.admin-tab')[4].classList.add('active');
    document.getElementById('adminPaneNewAnnouncement').classList.add('active');
  } else if (tabName === 'securityTab') {
    document.querySelectorAll('.admin-tab')[5].classList.add('active');
    document.getElementById('adminPaneSecurityTab').classList.add('active');
  }
}

function setupNavigation() {
  const links = document.querySelectorAll('.nav-link');
  const navMenu = document.getElementById('navMenu');
  const toggleBtn = document.getElementById('mobileToggleBtn');
  const hamburgerIcon = document.getElementById('hamburgerIcon');
  const overlay = document.getElementById('mobileNavOverlay');

  function openMobileMenu() {
    navMenu?.classList.add('active');
    overlay?.classList.add('active');
    toggleBtn?.classList.add('active');
    toggleBtn?.setAttribute('aria-expanded', 'true');
    if (hamburgerIcon) {
      hamburgerIcon.classList.remove('fa-bars');
      hamburgerIcon.classList.add('fa-xmark');
    }
    document.body.style.overflow = 'hidden';
  }

  function closeMobileMenu() {
    navMenu?.classList.remove('active');
    overlay?.classList.remove('active');
    toggleBtn?.classList.remove('active');
    toggleBtn?.setAttribute('aria-expanded', 'false');
    if (hamburgerIcon) {
      hamburgerIcon.classList.remove('fa-xmark');
      hamburgerIcon.classList.add('fa-bars');
    }
    document.body.style.overflow = '';
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (navMenu?.classList.contains('active')) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });
  }

  links.forEach(link => {
    link.addEventListener('click', () => {
      links.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
      closeMobileMenu();
    });
  });

  if (overlay) {
    overlay.addEventListener('click', closeMobileMenu);
  }

  document.addEventListener('click', (e) => {
    if (navMenu?.classList.contains('active')) {
      const isInsideMenu = navMenu.contains(e.target);
      const isInsideToggle = toggleBtn && toggleBtn.contains(e.target);
      if (!isInsideMenu && !isInsideToggle) {
        closeMobileMenu();
      }
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu?.classList.contains('active')) {
      closeMobileMenu();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 992 && navMenu?.classList.contains('active')) {
      closeMobileMenu();
    }
  });
}

function setupMobileQuickNavHighlight() {
  const links = document.querySelectorAll('.nav-link');
  window.addEventListener('scroll', () => {
    let current = 'home';
    const sections = document.querySelectorAll('section');
    sections.forEach(sec => {
      const top = sec.offsetTop - 140;
      if (window.scrollY >= top) {
        current = sec.getAttribute('id');
      }
    });

    links.forEach(l => {
      l.classList.remove('active');
      if (l.getAttribute('href') === `#${current}`) {
        l.classList.add('active');
      }
    });
  });
}

function setupCatalogFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderProductsCatalog(btn.getAttribute('data-filter'));
    });
  });
}

function switchSimTab(tab) {
  document.querySelectorAll('.sim-tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.sim-content-pane').forEach(p => p.classList.remove('active'));

  if (tab === 'linear') {
    document.getElementById('tabSimLinear').classList.add('active');
    document.getElementById('paneSimLinear').classList.add('active');
    drawLinearSim();
  } else if (tab === 'parabola') {
    document.getElementById('tabSimParabola').classList.add('active');
    document.getElementById('paneSimParabola').classList.add('active');
    drawParabolaSim();
  } else if (tab === 'hexagon') {
    document.getElementById('tabSimHexagon').classList.add('active');
    document.getElementById('paneSimHexagon').classList.add('active');
    drawHexagonSim();
  }
}

function initLinearSimCanvas() { drawLinearSim(); }
function drawLinearSim() {
  const canvas = document.getElementById('canvasLinear');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height, cx = w/2, cy = h/2 + 30, scale = 40;
  ctx.fillStyle = '#090E1A'; ctx.fillRect(0,0,w,h);
  ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1;
  for (let x = 0; x < w; x += scale) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,h); ctx.stroke(); }
  for (let y = 0; y < h; y += scale) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(w,y); ctx.stroke(); }
  ctx.strokeStyle = '#64748B'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx,10); ctx.lineTo(cx,h-10); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10,cy); ctx.lineTo(w-10,cy); ctx.stroke();

  const s1 = document.getElementById('switchYNeg2x')?.checked;
  const s2 = document.getElementById('switchYxPlus3')?.checked;
  const s3 = document.getElementById('switchYx')?.checked;
  const s4 = document.getElementById('switchYHalfX')?.checked;

  function drawLineEq(slope, intercept, color, isChecked) {
    if (!isChecked) return;
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.shadowColor = color; ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(cx + (-6)*scale, cy - (slope*(-6)+intercept)*scale);
    ctx.lineTo(cx + (6)*scale, cy - (slope*(6)+intercept)*scale);
    ctx.stroke(); ctx.restore();
  }

  drawLineEq(-2, 0, '#FF4D6D', s1);
  drawLineEq(1, 3, '#4895EF', s2);
  drawLineEq(1, 0, '#06D6A0', s3);
  drawLineEq(0.5, 0, '#FFB703', s4);
}

function initParabolaSimCanvas() { drawParabolaSim(); }
function drawParabolaSim() {
  const canvas = document.getElementById('canvasParabola');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height, cx = w/2, cy = h/2 + 80, scale = 32;
  ctx.fillStyle = '#090E1A'; ctx.fillRect(0,0,w,h);
  ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1;
  for (let x = 0; x < w; x += scale) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,h); ctx.stroke(); }
  for (let y = 0; y < h; y += scale) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(w,y); ctx.stroke(); }
  ctx.strokeStyle = '#64748B'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx,10); ctx.lineTo(cx,h-10); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10,cy); ctx.lineTo(w-10,cy); ctx.stroke();

  const p1 = document.getElementById('switchPar1')?.checked;
  const p2 = document.getElementById('switchPar2')?.checked;
  const p3 = document.getElementById('switchPar3')?.checked;
  const p4 = document.getElementById('switchPar4')?.checked;

  function drawCurve(func, color, isChecked) {
    if (!isChecked) return;
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.shadowColor = color; ctx.shadowBlur = 14;
    ctx.beginPath(); let first = true;
    for (let x = -5; x <= 5; x += 0.1) {
      let py = cy - func(x)*scale;
      let px = cx + x*scale;
      if (first) { ctx.moveTo(px, py); first = false; } else { ctx.lineTo(px, py); }
    }
    ctx.stroke(); ctx.restore();
  }

  drawCurve(x => 0.25*x*x + 8, '#F72585', p1);
  drawCurve(x => x*x, '#06D6A0', p2);
  drawCurve(x => x*x - 3, '#F4A261', p3);
  drawCurve(x => -x*x + 7, '#FF4D6D', p4);
}

let hexagonAnimOffset = 0;
let isAnimatingHexagon = false;

function initHexagonSimCanvas() { drawHexagonSim(); }
function drawHexagonSim() {
  const canvas = document.getElementById('canvasHexagon');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height, cx = w/2, cy = h/2 + 10, r = 160;
  ctx.fillStyle = '#1D140B'; ctx.fillRect(0,0,w,h);
  ctx.strokeStyle = '#3A2717'; ctx.lineWidth = 8; ctx.strokeRect(10,10,w-20,h-20);
  ctx.fillStyle = '#D4A373'; ctx.font = '22px Outfit, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('ஒழுங்கான அறுகோணி', cx, 46);

  const vertices = [];
  for (let i = 0; i < 6; i++) {
    let angle = (i * 60 - 30) * Math.PI / 180;
    vertices.push({ x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) });
  }

  ctx.strokeStyle = '#D4A373'; ctx.lineWidth = 5; ctx.beginPath();
  ctx.moveTo(vertices[0].x, vertices[0].y);
  for (let i = 1; i < 6; i++) { ctx.lineTo(vertices[i].x, vertices[i].y); }
  ctx.closePath(); ctx.stroke();

  const cornerColors = ['#06D6A0', '#FF4D6D', '#4895EF', '#000000', '#FFB703', '#94A3B8'];
  for (let i = 0; i < 6; i++) {
    let v = vertices[i], prevV = vertices[(i + 5) % 6], nextV = vertices[(i + 1) % 6];
    let a1 = Math.atan2(prevV.y - v.y, prevV.x - v.x), a2 = Math.atan2(nextV.y - v.y, nextV.x - v.x);
    let shift = isAnimatingHexagon ? hexagonAnimOffset : 0;
    let dx = Math.cos((i * 60 - 30) * Math.PI / 180) * shift;
    let dy = Math.sin((i * 60 - 30) * Math.PI / 180) * shift;

    ctx.save(); ctx.fillStyle = cornerColors[i]; ctx.beginPath();
    ctx.moveTo(v.x + dx, v.y + dy); ctx.arc(v.x + dx, v.y + dy, 45, a1, a2, false);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FFB703'; ctx.beginPath(); ctx.arc(v.x + dx, v.y + dy, 7, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

function toggleHexagonPieceAnimation() {
  if (isAnimatingHexagon) return;
  isAnimatingHexagon = true;
  let dir = 1;
  let timer = setInterval(() => {
    hexagonAnimOffset += dir * 2;
    if (hexagonAnimOffset >= 25) dir = -1;
    if (hexagonAnimOffset <= 0) { hexagonAnimOffset = 0; isAnimatingHexagon = false; clearInterval(timer); }
    drawHexagonSim();
  }, 20);
}

function handleInquirySubmit(e) {
  e.preventDefault();
  const code = document.getElementById('inqProduct').value;
  window.open(window.ProductStore.getWhatsAppOrderUrl(code), '_blank');
}

function handleAddNewItem(e) {
  e.preventDefault();
  const title = document.getElementById('newItemTitle').value;
  const category = document.getElementById('newItemCategory').value;
  const price = document.getElementById('newItemPrice').value;
  const stock = document.getElementById('newItemStock').value;
  const isFeatured = document.getElementById('newItemFeatured').checked;
  const isBestSeller = document.getElementById('newItemBestSeller').checked;
  const imageInput = document.getElementById('newItemImage').value;
  const desc = document.getElementById('newItemDesc').value;

  window.ProductStore.addProduct({
    name: title, category: category, price: price, stockStatus: stock,
    featured: isFeatured, bestSeller: isBestSeller, image: imageInput || 'images/Product-01.jpg', description: desc
  });

  alert('Product added to database.');
  renderProductsCatalog(); renderAdminProductsTable(); closeAdminModal();
}

function handleAddNewAnnouncement(e) {
  e.preventDefault();
  const title = document.getElementById('newAncTitle').value;
  const date = document.getElementById('newAncDate').value;
  const image = document.getElementById('newAncImage').value;
  const desc = document.getElementById('newAncDesc').value;

  window.ProductStore.addAnnouncement({
    title: title,
    date: date,
    image: image || 'images/Announcement-01.jpg',
    shortDesc: desc
  });

  alert('Institutional Announcement Published!');
  renderAnnouncementsSlider();
  renderAdminAnnouncementsTable();
  closeAdminModal();
}

// Expose render functions globally for live Firestore sync updates
window.renderProductsCatalog = renderProductsCatalog;
window.renderAdminProductsTable = renderAdminProductsTable;
window.renderAnnouncements = renderAnnouncementsSlider;
window.renderAdminAnnouncementsTable = renderAdminAnnouncementsTable;
window.renderBanners = typeof renderBannersSlider === 'function' ? renderBannersSlider : null;
