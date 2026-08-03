'use client';

import React, { useState, useEffect } from 'react';
import {
  Product,
  Announcement,
  Banner,
  AdminConfig,
  getWhatsAppOrderUrl,
  validateProduct,
  validateAnnouncement,
} from '@/lib/store';
import {
  validateImageFile,
  optimizeImageFile,
  formatBytes,
  OptimizedImageResult,
} from '@/lib/imageOptimizer';

interface ModalsProps {
  selectedProduct: Product | null;
  onCloseProductModal: () => void;
  products: Product[];

  selectedPoster: Announcement | null;
  onClosePosterModal: () => void;

  showAdminLogin: boolean;
  onCloseAdminLogin: () => void;
  onAdminLoginSubmit: (u: string, p: string) => Promise<boolean>;
  onForgotPassword: (email: string) => Promise<boolean>;

  showAdminDashboard: boolean;
  onCloseAdminDashboard: () => void;
  onAdminLogout: () => void;
  adminConfig: AdminConfig;
  onUpdateAdminPassword: (currentPass: string, newPass: string) => Promise<boolean>;
  currentUserEmail?: string | null;

  announcements: Announcement[];
  banners: Banner[];

  onUpdateProduct: (code: string, fields: Partial<Product>) => Promise<boolean>;
  onDeleteProduct: (code: string) => Promise<boolean>;
  onAddProduct: (prod: Omit<Product, 'id' | 'priceFormatted'>) => Promise<boolean>;

  onUpdateAnnouncement: (id: string, fields: Partial<Announcement>) => Promise<boolean>;
  onTogglePublishAnnouncement: (id: string) => Promise<boolean>;
  onDeleteAnnouncement: (id: string) => Promise<boolean>;
  onAddAnnouncement: (anc: Omit<Announcement, 'id' | 'published' | 'order'>) => Promise<boolean>;

  onAddBanner: (banner: Omit<Banner, 'id' | 'contactNumber'>) => void;
  onDeleteBanner: (id: string) => void;

  embeddedAdminView?: boolean;
}

export const Modals: React.FC<ModalsProps> = ({
  selectedProduct,
  onCloseProductModal,
  products,

  selectedPoster,
  onClosePosterModal,

  showAdminLogin,
  onCloseAdminLogin,
  onAdminLoginSubmit,
  onForgotPassword,

  showAdminDashboard,
  onCloseAdminDashboard,
  onAdminLogout,
  adminConfig,
  onUpdateAdminPassword,
  currentUserEmail,

  announcements,
  banners,

  onUpdateProduct,
  onDeleteProduct,
  onAddProduct,

  onUpdateAnnouncement,
  onTogglePublishAnnouncement,
  onDeleteAnnouncement,
  onAddAnnouncement,

  onAddBanner,
  onDeleteBanner,

  embeddedAdminView = false,
}) => {
  // Save & Feedback Status
  const [isSaving, setIsSaving] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Login & Forgot Password state
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [isForgotPassMode, setIsForgotPassMode] = useState(false);
  const [loginFeedback, setLoginFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  useEffect(() => {
    if (showAdminLogin) {
      setLoginUser('');
      setLoginPass('');
      setLoginFeedback(null);
      setIsForgotPassMode(false);
    }
  }, [showAdminLogin]);

  // Dashboard active tab
  const [adminTab, setAdminTab] = useState<'productsTable' | 'announcementsTable' | 'bannersTable' | 'newProduct' | 'newAnnouncement' | 'newBanner' | 'securityTab'>('productsTable');

  // Edit Product Modal state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Edit Announcement Modal state
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);

  // New Product Form state
  const [newItemTitle, setNewItemTitle] = useState('');
  const [newItemCategory, setNewItemCategory] = useState('Educational Geometry Boards');
  const [newItemPrice, setNewItemPrice] = useState('');
  const [newItemStock, setNewItemStock] = useState('In Stock');
  const [newItemImage, setNewItemImage] = useState('/images/Product-01.jpg');
  const [newItemFeatured, setNewItemFeatured] = useState(false);
  const [newItemBestSeller, setNewItemBestSeller] = useState(false);
  const [newItemDesc, setNewItemDesc] = useState('');
  const [newItemPurpose, setNewItemPurpose] = useState('');
  const [newItemOrderIndex, setNewItemOrderIndex] = useState('');

  // New Announcement Form state
  const [newAncTitle, setNewAncTitle] = useState('');
  const [newAncDate, setNewAncDate] = useState('');
  const [newAncImage, setNewAncImage] = useState('/images/Announcement-01.jpg');
  const [newAncDesc, setNewAncDesc] = useState('');

  // New Banner Form state
  const [newBannerTitle, setNewBannerTitle] = useState('');
  const [newBannerSubtitle, setNewBannerSubtitle] = useState('');
  const [newBannerTag, setNewBannerTag] = useState('Promotional Campaign');
  const [newBannerImage, setNewBannerImage] = useState('/images/Advertisement-1.jpg');
  const [newBannerDesc, setNewBannerDesc] = useState('');

  // Password update form state
  const [currentAdminPass, setCurrentAdminPass] = useState('');
  const [newAdminPass, setNewAdminPass] = useState('');
  const [confirmAdminPass, setConfirmAdminPass] = useState('');

  // Image optimization & validation state
  const [newItemImageMeta, setNewItemImageMeta] = useState<OptimizedImageResult | null>(null);
  const [newItemImageError, setNewItemImageError] = useState<string | null>(null);

  const [editingProductImageMeta, setEditingProductImageMeta] = useState<OptimizedImageResult | null>(null);
  const [editingProductImageError, setEditingProductImageError] = useState<string | null>(null);

  const [newAncImageMeta, setNewAncImageMeta] = useState<OptimizedImageResult | null>(null);
  const [newAncImageError, setNewAncImageError] = useState<string | null>(null);

  const [editingAncImageMeta, setEditingAncImageMeta] = useState<OptimizedImageResult | null>(null);
  const [editingAncImageError, setEditingAncImageError] = useState<string | null>(null);

  const [newBannerImageMeta, setNewBannerImageMeta] = useState<OptimizedImageResult | null>(null);
  const [newBannerImageError, setNewBannerImageError] = useState<string | null>(null);

  // File Upload Handler with Format Validation & Automatic Compression (100KB - 300KB)
  const handleOptimizedFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    onSuccess: (dataUrl: string, meta: OptimizedImageResult) => void,
    onError: (errMsg: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 1. Format & Size Pre-Validation
    const validation = validateImageFile(file);
    if (!validation.valid) {
      onError(validation.error || 'Invalid file.');
      e.target.value = '';
      return;
    }

    try {
      // 2. Perform Automatic Image Resizing & WebP / JPEG Compression
      const result = await optimizeImageFile(file, { maxDimension: 1000, targetMaxKb: 350 });
      onSuccess(result.dataUrl, result);
    } catch (err: any) {
      onError(err?.message || 'Failed to optimize image.');
      e.target.value = '';
    }
  };

  // Login Submit
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginFeedback(null);
    setIsLoggingIn(true);
    try {
      const success = await onAdminLoginSubmit(loginUser, loginPass);
      if (success) {
        setLoginFeedback({ type: 'success', text: 'Admin logged in successfully.' });
        setLoginPass('');
      } else {
        setLoginFeedback({ type: 'error', text: 'Invalid email or password.' });
      }
    } catch (err: any) {
      setLoginFeedback({ type: 'error', text: err?.message || 'Authentication failed. Please check credentials.' });
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginUser || !loginUser.includes('@')) {
      setLoginFeedback({ type: 'error', text: 'Please enter a valid admin email address.' });
      return;
    }
    setLoginFeedback(null);
    setIsLoggingIn(true);
    try {
      await onForgotPassword(loginUser);
      setLoginFeedback({ type: 'success', text: `Password reset email sent to ${loginUser}! Check your inbox.` });
    } catch (err: any) {
      setLoginFeedback({ type: 'error', text: err?.message || 'Failed to send reset email.' });
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Create Product Submit
  const handleAddProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackMsg(null);

    const payload = {
      productCode: '', // auto-generated
      name: newItemTitle,
      category: newItemCategory,
      price: Number(newItemPrice),
      stockStatus: newItemStock,
      image: newItemImage || '/images/Product-01.jpg',
      featured: newItemFeatured,
      bestSeller: newItemBestSeller,
      newArrival: true,
      description: newItemDesc,
      learningPurpose: newItemPurpose,
      orderIndex: newItemOrderIndex !== '' ? Number(newItemOrderIndex) : undefined,
    };

    const valErr = validateProduct(payload);
    if (valErr) {
      setFeedbackMsg({ type: 'error', text: valErr });
      alert('Validation Error: ' + valErr);
      return;
    }

    setIsSaving(true);
    try {
      await onAddProduct(payload);
      setFeedbackMsg({ type: 'success', text: 'New Product saved to Firestore and published to website successfully!' });
      alert('New Product saved to Firestore and published to website successfully!');
      setNewItemTitle('');
      setNewItemPrice('');
      setNewItemDesc('');
      setNewItemPurpose('');
      setNewItemOrderIndex('');
      setAdminTab('productsTable');
    } catch (err: any) {
      const errMsg = err?.message || 'Failed to save product to Firestore.';
      setFeedbackMsg({ type: 'error', text: errMsg });
      alert('Error Saving Product: ' + errMsg);
    } finally {
      setIsSaving(false);
    }
  };

  // Save Edit Product Submit
  const handleSaveEditedProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setFeedbackMsg(null);

    const valErr = validateProduct(editingProduct);
    if (valErr) {
      setFeedbackMsg({ type: 'error', text: valErr });
      alert('Validation Error: ' + valErr);
      return;
    }

    setIsSaving(true);
    try {
      await onUpdateProduct(editingProduct.productCode, {
        name: editingProduct.name,
        category: editingProduct.category,
        price: Number(editingProduct.price),
        stockStatus: editingProduct.stockStatus,
        description: editingProduct.description,
        learningPurpose: editingProduct.learningPurpose,
        image: editingProduct.image,
        featured: editingProduct.featured,
        bestSeller: editingProduct.bestSeller,
        orderIndex: editingProduct.orderIndex !== undefined && editingProduct.orderIndex !== null ? Number(editingProduct.orderIndex) : undefined,
      });
      setFeedbackMsg({ type: 'success', text: 'Product changes saved to Firestore successfully!' });
      alert('Product changes saved to Firestore successfully!');
      setEditingProduct(null);
    } catch (err: any) {
      const errMsg = err?.message || 'Failed to save product changes to Firestore.';
      setFeedbackMsg({ type: 'error', text: errMsg });
      alert('Error Saving Product Changes: ' + errMsg);
    } finally {
      setIsSaving(false);
    }
  };

  // Create Announcement Submit
  const handleAddAncSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackMsg(null);

    const payload = {
      title: newAncTitle,
      date: newAncDate || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      image: newAncImage || '/images/Announcement-01.jpg',
      shortDesc: newAncDesc,
    };

    const valErr = validateAnnouncement(payload);
    if (valErr) {
      setFeedbackMsg({ type: 'error', text: valErr });
      alert('Validation Error: ' + valErr);
      return;
    }

    setIsSaving(true);
    try {
      await onAddAnnouncement(payload);
      setFeedbackMsg({ type: 'success', text: 'Announcement published and saved to Firestore successfully!' });
      alert('Announcement published and saved to Firestore successfully!');
      setNewAncTitle('');
      setNewAncDate('');
      setNewAncDesc('');
      setAdminTab('announcementsTable');
    } catch (err: any) {
      const errMsg = err?.message || 'Failed to save announcement to Firestore.';
      setFeedbackMsg({ type: 'error', text: errMsg });
      alert('Error Saving Announcement: ' + errMsg);
    } finally {
      setIsSaving(false);
    }
  };

  // Save Edit Announcement Submit
  const handleSaveEditedAnc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAnnouncement) return;
    setFeedbackMsg(null);

    const valErr = validateAnnouncement(editingAnnouncement);
    if (valErr) {
      setFeedbackMsg({ type: 'error', text: valErr });
      alert('Validation Error: ' + valErr);
      return;
    }

    setIsSaving(true);
    try {
      await onUpdateAnnouncement(editingAnnouncement.id, {
        title: editingAnnouncement.title,
        date: editingAnnouncement.date,
        shortDesc: editingAnnouncement.shortDesc,
        image: editingAnnouncement.image,
        order: editingAnnouncement.order,
      });
      setFeedbackMsg({ type: 'success', text: 'Announcement updated and saved to Firestore successfully!' });
      alert('Announcement updated and saved to Firestore successfully!');
      setEditingAnnouncement(null);
    } catch (err: any) {
      const errMsg = err?.message || 'Failed to save announcement changes to Firestore.';
      setFeedbackMsg({ type: 'error', text: errMsg });
      alert('Error Saving Announcement Changes: ' + errMsg);
    } finally {
      setIsSaving(false);
    }
  };

  // Create Banner Submit
  const handleAddBannerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddBanner({
      title: newBannerTitle,
      subtitle: newBannerSubtitle || 'Institutional Campaign',
      tag: newBannerTag || 'Promotional Campaign',
      image: newBannerImage || '/images/Advertisement-1.jpg',
      description: newBannerDesc || 'Promotional banner.',
    });
    alert('Advertisement Banner added!');
    setNewBannerTitle('');
    setNewBannerSubtitle('');
    setNewBannerDesc('');
    setAdminTab('bannersTable');
  };

  // Update Password Submit
  const handlePasswordChangeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackMsg(null);

    if (!currentAdminPass) {
      setFeedbackMsg({ type: 'error', text: 'Please enter your Current Password to re-authenticate.' });
      return;
    }
    if (newAdminPass !== confirmAdminPass) {
      setFeedbackMsg({ type: 'error', text: 'New Password and Confirm New Password do not match!' });
      return;
    }
    if (newAdminPass.length < 6) {
      setFeedbackMsg({ type: 'error', text: 'New Password must be at least 6 characters long.' });
      return;
    }

    setIsSaving(true);
    try {
      await onUpdateAdminPassword(currentAdminPass, newAdminPass);
      setFeedbackMsg({ type: 'success', text: 'Admin password updated successfully via Firebase Authentication!' });
      alert('Admin password updated successfully!');
      setCurrentAdminPass('');
      setNewAdminPass('');
      setConfirmAdminPass('');
    } catch (err: any) {
      const msg = err?.message || 'Failed to update admin password.';
      setFeedbackMsg({ type: 'error', text: msg });
      alert(msg);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      {/* 1. Dedicated Product Details Modal */}
      {selectedProduct && (
        <div className="modal-overlay active" id="productModal">
          <div className="modal-card">
            <button className="modal-close" onClick={onCloseProductModal}>&times;</button>
            <div className="modal-body" id="modalBodyContent">
              <div className="modal-product-layout">
                <div>
                  <img src={selectedProduct.image} alt={selectedProduct.name} className="modal-product-img" />
                </div>
                <div>
                  <span className="product-category-tag">{selectedProduct.category}</span>
                  <h2 style={{ fontSize: '1.8rem', marginBottom: '8px' }}>{selectedProduct.name}</h2>

                  <div style={{ display: 'flex', gap: '14px', alignItems: 'center', marginBottom: '18px' }}>
                    <span style={{ color: 'var(--brand-gold)', fontWeight: 800, fontSize: '1.5rem' }}>
                      {selectedProduct.priceFormatted}
                    </span>
                    <span className="stock-tag-sm" style={{ fontSize: '0.85rem', padding: '4px 12px' }}>
                      {selectedProduct.stockStatus}
                    </span>
                  </div>

                  <h4 style={{ color: 'var(--brand-sky)', marginBottom: '6px' }}>
                    <i className="fa-solid fa-align-left"></i> Full Description:
                  </h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '18px', lineHeight: 1.6 }}>
                    {selectedProduct.description}
                  </p>

                  {selectedProduct.learningPurpose && (
                    <>
                      <h4 style={{ color: 'var(--brand-gold)', marginBottom: '6px' }}>
                        <i className="fa-solid fa-graduation-cap"></i> Learning Purpose & Objective:
                      </h4>
                      <p style={{
                        color: 'var(--text-main)',
                        fontSize: '0.92rem',
                        marginBottom: '18px',
                        background: 'rgba(245,158,11,0.08)',
                        borderLeft: '3px solid var(--brand-gold)',
                        padding: '10px 14px',
                        borderRadius: '4px',
                      }}>
                        {selectedProduct.learningPurpose}
                      </p>
                    </>
                  )}

                  {selectedProduct.features && selectedProduct.features.length > 0 && (
                    <>
                      <h4 style={{ color: 'var(--brand-emerald)', marginBottom: '6px' }}>
                        <i className="fa-solid fa-list-check"></i> Key Specifications & Features:
                      </h4>
                      <ul style={{ marginLeft: '20px', color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '20px' }}>
                        {selectedProduct.features.map((f, i) => (
                          <li key={i}>{f}</li>
                        ))}
                      </ul>
                    </>
                  )}

                  <div style={{
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '12px',
                    padding: '14px',
                    marginBottom: '22px',
                  }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.88rem' }}>
                      <div><span style={{ color: 'var(--text-muted)' }}>Unique Product Code:</span> <br /><strong style={{ color: 'var(--brand-gold)', fontSize: '1rem' }}>{selectedProduct.productCode}</strong></div>
                      <div><span style={{ color: 'var(--text-muted)' }}>Availability:</span> <br /><strong style={{ color: 'var(--brand-emerald)' }}>{selectedProduct.stockStatus}</strong></div>
                      <div><span style={{ color: 'var(--text-muted)' }}>Category:</span> <br /><strong>{selectedProduct.category}</strong></div>
                      <div><span style={{ color: 'var(--text-muted)' }}>Target Level:</span> <br /><strong>{selectedProduct.targetLevel || 'Mathematics & Science'}</strong></div>
                    </div>
                  </div>

                  <a
                    href={getWhatsAppOrderUrl(selectedProduct.productCode, products)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-whatsapp full-width"
                    style={{ padding: '14px', fontSize: '1.05rem' }}
                  >
                    <i className="fa-brands fa-whatsapp"></i> Order via WhatsApp ({selectedProduct.productCode})
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Poster Lightbox Modal */}
      {selectedPoster && (
        <div className="modal-overlay active" id="posterModal">
          <div className="modal-card small" style={{ maxWidth: '550px', padding: '20px', textAlign: 'center' }}>
            <button className="modal-close" onClick={onClosePosterModal}>&times;</button>
            <div id="posterModalContent">
              <img
                src={selectedPoster.image}
                alt={selectedPoster.title}
                style={{ width: '100%', borderRadius: '12px', marginBottom: '16px', maxHeight: '70vh', objectFit: 'contain' }}
              />
              <h3 style={{ fontSize: '1.25rem', marginBottom: '6px' }}>{selectedPoster.title}</h3>
              <p style={{ color: 'var(--brand-gold)', fontWeight: 700, fontSize: '0.88rem', marginBottom: '12px' }}>
                {selectedPoster.date}
              </p>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '20px' }}>
                {selectedPoster.shortDesc}
              </p>
              <a
                href={`https://wa.me/94789095038?text=Hello%20SJ%20Institution,%20I%20have%20an%20inquiry%20regarding%20${encodeURIComponent(selectedPoster.title)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp full-width"
              >
                <i className="fa-brands fa-whatsapp"></i> Contact via WhatsApp (078 9095038)
              </a>
            </div>
          </div>
        </div>
      )}

      {/* 3. Secure Admin Login & Password Reset Modal */}
      {showAdminLogin && (
        <div className="modal-overlay active" id="adminLoginModal">
          <div className="modal-card small">
            <button className="modal-close" onClick={onCloseAdminLogin}>&times;</button>
            <div className="modal-header center" style={{ marginBottom: '20px' }}>
              <img src="/images/Logo.png" alt="SJ Logo" style={{ height: '54px', marginBottom: '10px' }} />
              <h3>{isForgotPassMode ? 'Reset Admin Password' : 'Admin Portal Login'}</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                {isForgotPassMode ? 'Send password reset link to admin email' : 'Firebase Authenticated Admin Access'}
              </p>
            </div>

            {loginFeedback && (
              <div style={{
                padding: '10px 14px',
                borderRadius: '8px',
                marginBottom: '16px',
                fontWeight: 600,
                fontSize: '0.85rem',
                backgroundColor: loginFeedback.type === 'success' ? 'rgba(16,185,129,0.15)' : 'rgba(244,63,94,0.15)',
                color: loginFeedback.type === 'success' ? '#34d399' : '#f87171',
                border: `1px solid ${loginFeedback.type === 'success' ? 'rgba(16,185,129,0.4)' : 'rgba(244,63,94,0.4)'}`,
              }}>
                <i className={`fa-solid ${loginFeedback.type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation'}`} style={{ marginRight: '8px' }}></i>
                {loginFeedback.text}
              </div>
            )}

            {!isForgotPassMode ? (
              <form onSubmit={handleLoginSubmit} autoComplete="off">
                <div className="form-group">
                  <label htmlFor="adminUsernameInput">Admin Email Address *</label>
                  <input
                    type="email"
                    id="adminUsernameInput"
                    className="form-control"
                    placeholder="Enter admin email address"
                    value={loginUser}
                    onChange={e => setLoginUser(e.target.value)}
                    autoComplete="off"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="adminPasswordInput">Password *</label>
                  <input
                    type="password"
                    id="adminPasswordInput"
                    className="form-control"
                    placeholder="Enter password"
                    value={loginPass}
                    onChange={e => setLoginPass(e.target.value)}
                    autoComplete="new-password"
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary full-width" style={{ marginBottom: '12px' }} disabled={isLoggingIn}>
                  <i className={`fa-solid ${isLoggingIn ? 'fa-spinner fa-spin' : 'fa-lock'}`}></i>{' '}
                  {isLoggingIn ? 'Authenticating...' : 'Login to Admin Portal'}
                </button>
                <div style={{ textAlign: 'center' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setIsForgotPassMode(true);
                      setLoginFeedback(null);
                    }}
                    className="btn btn-outline btn-sm"
                    style={{ border: 'none', color: 'var(--brand-sky)', textDecoration: 'underline' }}
                  >
                    Forgot Admin Password?
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleForgotPasswordSubmit} autoComplete="off">
                <div className="form-group">
                  <label htmlFor="forgotEmailInput">Admin Email Address *</label>
                  <input
                    type="email"
                    id="forgotEmailInput"
                    className="form-control"
                    placeholder="Enter admin email address"
                    value={loginUser}
                    onChange={e => setLoginUser(e.target.value)}
                    autoComplete="off"
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary full-width" style={{ marginBottom: '12px' }} disabled={isLoggingIn}>
                  <i className={`fa-solid ${isLoggingIn ? 'fa-spinner fa-spin' : 'fa-paper-plane'}`}></i>{' '}
                  {isLoggingIn ? 'Sending Reset Email...' : 'Send Password Reset Email'}
                </button>
                <div style={{ textAlign: 'center' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setIsForgotPassMode(false);
                      setLoginFeedback(null);
                    }}
                    className="btn btn-outline btn-sm"
                    style={{ border: 'none', color: 'var(--brand-sky)', textDecoration: 'underline' }}
                  >
                    &larr; Back to Admin Login
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 4. Edit Single Product Modal Overlay */}
      {editingProduct && (
        <div className="modal-overlay active" style={{ zIndex: 2500 }}>
          <div className="modal-card">
            <button className="modal-close" onClick={() => setEditingProduct(null)}>&times;</button>
            <h3 style={{ color: 'var(--brand-gold)', marginBottom: '16px' }}>
              <i className="fa-solid fa-pen-to-square"></i> Edit Product ({editingProduct.productCode})
            </h3>
            <form onSubmit={handleSaveEditedProduct}>
              <div className="form-group">
                <label>Product Name *</label>
                <input
                  type="text"
                  className="form-control"
                  value={editingProduct.name}
                  onChange={e => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Category *</label>
                <select
                  className="form-control"
                  value={editingProduct.category}
                  onChange={e => setEditingProduct({ ...editingProduct, category: e.target.value })}
                >
                  <option value="Graph Boards">Graph Boards (LKR 5,000)</option>
                  <option value="Educational Geometry Boards">Educational Geometry Boards (LKR 1,600)</option>
                  <option value="Educational Mathematics Boards">Educational Mathematics Boards (LKR 1,600)</option>
                  <option value="Science Teaching Aids">Science Teaching Aids</option>
                </select>
              </div>
              <div className="form-group">
                <label>Price (LKR) *</label>
                <input
                  type="number"
                  className="form-control"
                  value={editingProduct.price}
                  onChange={e => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Stock Status</label>
                <select
                  className="form-control"
                  value={editingProduct.stockStatus}
                  onChange={e => setEditingProduct({ ...editingProduct, stockStatus: e.target.value })}
                >
                  <option value="In Stock">In Stock</option>
                  <option value="Out of Stock">Out of Stock</option>
                  <option value="Pre-Order">Pre-Order</option>
                </select>
              </div>

              {/* Dual Image Upload / Link */}
              <div className="form-group">
                <label>Product Image Asset (Upload File or Enter Link)</label>
                <div className="image-chooser-box" style={{ background: 'rgba(19, 27, 46, 0.6)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '14px' }}>
                  <label style={{ fontSize: '0.82rem', color: 'var(--brand-sky)', fontWeight: 700 }}>
                    Option 1: Upload & Auto-Compress Device File (JPG, JPEG, PNG, WebP)
                  </label>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/jpg"
                    className="form-control"
                    onChange={e => {
                      setEditingProductImageError(null);
                      handleOptimizedFileUpload(
                        e,
                        (url, meta) => {
                          setEditingProduct({ ...editingProduct, image: url });
                          setEditingProductImageMeta(meta);
                        },
                        (err) => setEditingProductImageError(err)
                      );
                    }}
                  />

                  {editingProductImageError && (
                    <div style={{ color: '#f87171', fontSize: '0.82rem', marginTop: '6px', fontWeight: 600 }}>
                      <i className="fa-solid fa-triangle-exclamation"></i> {editingProductImageError}
                    </div>
                  )}

                  <label style={{ fontSize: '0.82rem', color: 'var(--brand-sky)', marginTop: '10px', display: 'block', fontWeight: 700 }}>
                    Option 2: Image URL / Relative Link
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={editingProduct.image}
                    onChange={e => {
                      setEditingProduct({ ...editingProduct, image: e.target.value });
                      setEditingProductImageMeta(null);
                      setEditingProductImageError(null);
                    }}
                  />

                  <div className="img-preview-container" style={{ marginTop: '12px', display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <img src={editingProduct.image || '/images/Product-01.jpg'} className="img-preview-thumb" alt="Preview" style={{ width: '70px', height: '70px', objectFit: 'cover', borderRadius: '6px', border: '1px solid var(--border-color)' }} />
                    <div>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>Live Preview</span>
                      {editingProductImageMeta ? (
                        <span style={{ fontSize: '0.78rem', color: 'var(--brand-emerald)', fontWeight: 700, display: 'block', marginTop: '2px' }}>
                          <i className="fa-solid fa-circle-check"></i> Optimized: {editingProductImageMeta.formattedSize} ({editingProductImageMeta.width} × {editingProductImageMeta.height} px)
                        </span>
                      ) : (
                        <span style={{ fontSize: '0.78rem', color: 'var(--brand-gold)', display: 'block', marginTop: '2px' }}>
                          Ready for Firestore Database
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="form-group" style={{ display: 'flex', gap: '20px' }}>
                <label>
                  <input
                    type="checkbox"
                    checked={editingProduct.featured}
                    onChange={e => setEditingProduct({ ...editingProduct, featured: e.target.checked })}
                  /> Featured
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={editingProduct.bestSeller}
                    onChange={e => setEditingProduct({ ...editingProduct, bestSeller: e.target.checked })}
                  /> Best Seller
                </label>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  className="form-control"
                  rows={3}
                  value={editingProduct.description}
                  onChange={e => setEditingProduct({ ...editingProduct, description: e.target.value })}
                ></textarea>
              </div>
              <div className="form-group">
                <label>Learning Purpose & Objective</label>
                <textarea
                  className="form-control"
                  rows={2}
                  value={editingProduct.learningPurpose || ''}
                  onChange={e => setEditingProduct({ ...editingProduct, learningPurpose: e.target.value })}
                ></textarea>
              </div>
              <div className="form-group">
                <label>Order Index</label>
                <input
                  type="number"
                  className="form-control"
                  placeholder="e.g. 1"
                  value={editingProduct.orderIndex !== undefined && editingProduct.orderIndex !== null ? editingProduct.orderIndex : ''}
                  onChange={e => setEditingProduct({ ...editingProduct, orderIndex: e.target.value === '' ? undefined : Number(e.target.value) })}
                />
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="submit" className="btn btn-primary full-width" disabled={isSaving}>
                  <i className={`fa-solid ${isSaving ? 'fa-spinner fa-spin' : 'fa-floppy-disk'}`}></i>{' '}
                  {isSaving ? 'Saving to Firestore...' : 'Save Product Changes'}
                </button>
                <button type="button" className="btn btn-outline" onClick={() => setEditingProduct(null)} disabled={isSaving}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. Edit Single Announcement Modal Overlay */}
      {editingAnnouncement && (
        <div className="modal-overlay active" style={{ zIndex: 2500 }}>
          <div className="modal-card small">
            <button className="modal-close" onClick={() => setEditingAnnouncement(null)}>&times;</button>
            <h3 style={{ color: 'var(--brand-gold)', marginBottom: '16px' }}>
              <i className="fa-solid fa-pen-to-square"></i> Edit Announcement
            </h3>
            <form onSubmit={handleSaveEditedAnc}>
              <div className="form-group">
                <label>Title *</label>
                <input
                  type="text"
                  className="form-control"
                  value={editingAnnouncement.title}
                  onChange={e => setEditingAnnouncement({ ...editingAnnouncement, title: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Date *</label>
                <input
                  type="text"
                  className="form-control"
                  value={editingAnnouncement.date}
                  onChange={e => setEditingAnnouncement({ ...editingAnnouncement, date: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Poster Asset (Upload File or Enter Link)</label>
                <div className="image-chooser-box" style={{ background: 'rgba(19, 27, 46, 0.6)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '14px' }}>
                  <label style={{ fontSize: '0.82rem', color: 'var(--brand-sky)', fontWeight: 700 }}>
                    Option 1: Upload & Auto-Compress Device File (JPG, JPEG, PNG, WebP)
                  </label>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/jpg"
                    className="form-control"
                    onChange={e => {
                      setEditingAncImageError(null);
                      handleOptimizedFileUpload(
                        e,
                        (url, meta) => {
                          setEditingAnnouncement({ ...editingAnnouncement, image: url });
                          setEditingAncImageMeta(meta);
                        },
                        (err) => setEditingAncImageError(err)
                      );
                    }}
                  />

                  {editingAncImageError && (
                    <div style={{ color: '#f87171', fontSize: '0.82rem', marginTop: '6px', fontWeight: 600 }}>
                      <i className="fa-solid fa-triangle-exclamation"></i> {editingAncImageError}
                    </div>
                  )}

                  <label style={{ fontSize: '0.82rem', color: 'var(--brand-sky)', marginTop: '10px', display: 'block', fontWeight: 700 }}>
                    Option 2: Poster Image URL / Relative Link
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={editingAnnouncement.image}
                    onChange={e => {
                      setEditingAnnouncement({ ...editingAnnouncement, image: e.target.value });
                      setEditingAncImageMeta(null);
                      setEditingAncImageError(null);
                    }}
                  />

                  <div className="img-preview-container" style={{ marginTop: '12px', display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <img src={editingAnnouncement.image || '/images/Announcement-01.jpg'} className="img-preview-thumb" alt="Preview" style={{ width: '70px', height: '70px', objectFit: 'cover', borderRadius: '6px', border: '1px solid var(--border-color)' }} />
                    <div>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>Live Preview</span>
                      {editingAncImageMeta ? (
                        <span style={{ fontSize: '0.78rem', color: 'var(--brand-emerald)', fontWeight: 700, display: 'block', marginTop: '2px' }}>
                          <i className="fa-solid fa-circle-check"></i> Optimized: {editingAncImageMeta.formattedSize} ({editingAncImageMeta.width} × {editingAncImageMeta.height} px)
                        </span>
                      ) : (
                        <span style={{ fontSize: '0.78rem', color: 'var(--brand-gold)', display: 'block', marginTop: '2px' }}>
                          Ready for Firestore Database
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="form-group">
                <label>Short Description</label>
                <textarea
                  className="form-control"
                  rows={2}
                  value={editingAnnouncement.shortDesc}
                  onChange={e => setEditingAnnouncement({ ...editingAnnouncement, shortDesc: e.target.value })}
                ></textarea>
              </div>
              <div className="form-group">
                <label>Order Index</label>
                <input
                  type="number"
                  className="form-control"
                  value={editingAnnouncement.order || 1}
                  onChange={e => setEditingAnnouncement({ ...editingAnnouncement, order: Number(e.target.value) })}
                />
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="submit" className="btn btn-primary full-width" disabled={isSaving}>
                  <i className={`fa-solid ${isSaving ? 'fa-spinner fa-spin' : 'fa-floppy-disk'}`}></i>{' '}
                  {isSaving ? 'Saving to Firestore...' : 'Save Announcement'}
                </button>
                <button type="button" className="btn btn-outline" onClick={() => setEditingAnnouncement(null)} disabled={isSaving}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. Protected Admin Dashboard Modal */}
      {showAdminDashboard && (
        <div
          className={embeddedAdminView ? 'admin-embedded-container' : 'modal-overlay active'}
          id={embeddedAdminView ? undefined : 'adminModal'}
          onClick={embeddedAdminView ? undefined : onCloseAdminDashboard}
          style={embeddedAdminView ? { width: '100%' } : undefined}
        >
          <div
            className="modal-card large"
            onClick={embeddedAdminView ? undefined : (e) => e.stopPropagation()}
            style={{ position: 'relative', width: '100%' }}
          >
            {!embeddedAdminView && (
              <button
                className="modal-close"
                onClick={(e) => {
                  e.stopPropagation();
                  onCloseAdminDashboard();
                }}
                style={{ cursor: 'pointer', zIndex: 1000, pointerEvents: 'auto' }}
              >
                &times;
              </button>
            )}

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px',
              borderBottom: '1px solid var(--border-color)',
              paddingBottom: '14px',
            }}>
              <div>
                <h3 style={{ color: 'var(--brand-gold)' }}>
                  <i className="fa-solid fa-user-shield"></i> Admin Dashboard & Store Database Manager
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                  Authenticated Admin <span style={{ color: 'var(--brand-emerald)', fontWeight: 600 }}>(Firebase Session Active)</span>
                </p>
              </div>
              <button
                className="btn btn-outline btn-sm"
                onClick={onAdminLogout}
                style={{ color: 'var(--brand-rose)', borderColor: 'rgba(244,63,94,0.3)' }}
              >
                <i className="fa-solid fa-right-from-bracket"></i> Logout
              </button>
            </div>

            <div className="admin-tabs">
              <button
                className={`admin-tab ${adminTab === 'productsTable' ? 'active' : ''}`}
                onClick={() => setAdminTab('productsTable')}
              >
                <i className="fa-solid fa-boxes-stacked"></i> Products ({products.length})
              </button>
              <button
                className={`admin-tab ${adminTab === 'announcementsTable' ? 'active' : ''}`}
                onClick={() => setAdminTab('announcementsTable')}
              >
                <i className="fa-solid fa-bullhorn"></i> Announcements ({announcements.length})
              </button>
              <button
                className={`admin-tab ${adminTab === 'bannersTable' ? 'active' : ''}`}
                onClick={() => setAdminTab('bannersTable')}
              >
                <i className="fa-solid fa-rectangle-ad"></i> Banners ({banners.length})
              </button>
              <button
                className={`admin-tab ${adminTab === 'newProduct' ? 'active' : ''}`}
                onClick={() => setAdminTab('newProduct')}
              >
                <i className="fa-solid fa-plus-circle"></i> Add Product
              </button>
              <button
                className={`admin-tab ${adminTab === 'newAnnouncement' ? 'active' : ''}`}
                onClick={() => setAdminTab('newAnnouncement')}
              >
                <i className="fa-solid fa-circle-plus"></i> Add Announcement
              </button>
              <button
                className={`admin-tab ${adminTab === 'newBanner' ? 'active' : ''}`}
                onClick={() => setAdminTab('newBanner')}
              >
                <i className="fa-solid fa-rectangle-ad"></i> Add Banner
              </button>
              <button
                className={`admin-tab ${adminTab === 'securityTab' ? 'active' : ''}`}
                onClick={() => setAdminTab('securityTab')}
              >
                <i className="fa-solid fa-key"></i> Security Settings
              </button>
            </div>

            {/* Feedback Alert banner inside dashboard if present */}
            {feedbackMsg && (
              <div style={{
                padding: '12px 16px',
                borderRadius: '8px',
                marginBottom: '16px',
                fontWeight: 600,
                fontSize: '0.9rem',
                backgroundColor: feedbackMsg.type === 'success' ? 'rgba(16,185,129,0.15)' : 'rgba(244,63,94,0.15)',
                color: feedbackMsg.type === 'success' ? '#34d399' : '#f87171',
                border: `1px solid ${feedbackMsg.type === 'success' ? 'rgba(16,185,129,0.4)' : 'rgba(244,63,94,0.4)'}`,
              }}>
                <i className={`fa-solid ${feedbackMsg.type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation'}`} style={{ marginRight: '8px' }}></i>
                {feedbackMsg.text}
              </div>
            )}

            {/* Tab 1: Products Table */}
            {adminTab === 'productsTable' && (
              <div className="admin-pane active" id="adminPaneProductsTable">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Image</th>
                      <th>Code</th>
                      <th>Product Name</th>
                      <th>Order</th>
                      <th>Price (LKR)</th>
                      <th>Stock Status</th>
                      <th>Labels</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.reduce<Product[]>((acc, p) => {
                      const k = p.id || p.productCode;
                      if (k && !acc.some(existing => (existing.id || existing.productCode) === k)) {
                        acc.push(p);
                      }
                      return acc;
                    }, []).map(p => (
                      <tr key={p.id || p.productCode}>
                        <td><img src={p.image} className="table-thumb" alt={p.name} /></td>
                        <td><strong>{p.productCode}</strong></td>
                        <td>
                          <strong>{p.name}</strong><br />
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.category}</span>
                        </td>
                        <td><strong>#{p.orderIndex !== undefined && p.orderIndex !== null ? p.orderIndex : (p.order || p.productNumber || '-')}</strong></td>
                        <td>
                          <span style={{ color: 'var(--brand-gold)', fontWeight: 700 }}>
                            {p.priceFormatted || `LKR ${p.price?.toLocaleString()}`}
                          </span>
                        </td>
                        <td>
                          <span className="stock-tag-sm" style={{ fontSize: '0.8rem' }}>
                            {p.stockStatus}
                          </span>
                        </td>
                        <td>
                          {p.featured && <span className="badge-tag promo" style={{ marginRight: '4px', fontSize: '0.7rem' }}>Featured</span>}
                          {p.bestSeller && <span className="badge-tag new" style={{ fontSize: '0.7rem' }}>BestSeller</span>}
                          {!p.featured && !p.bestSeller && <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Standard</span>}
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '4px' }}>
                            <button
                              className="btn btn-sm btn-outline"
                              onClick={() => setEditingProduct(p)}
                              style={{ color: 'var(--brand-sky)', borderColor: 'rgba(56,189,248,0.3)' }}
                            >
                              <i className="fa-solid fa-pen"></i> Edit & Save
                            </button>
                            <button
                              className="btn btn-sm btn-outline"
                              onClick={async () => {
                                if (confirm(`Delete product ${p.productCode}?`)) {
                                  try {
                                    await onDeleteProduct(p.productCode);
                                    setFeedbackMsg({ type: 'success', text: `Product ${p.productCode} deleted from Firestore.` });
                                  } catch (err: any) {
                                    setFeedbackMsg({ type: 'error', text: err?.message || 'Failed to delete product.' });
                                  }
                                }
                              }}
                              style={{ color: 'var(--brand-rose)', borderColor: 'rgba(244,63,94,0.3)' }}
                            >
                              <i className="fa-solid fa-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Tab 2: Announcements Table */}
            {adminTab === 'announcementsTable' && (
              <div className="admin-pane active" id="adminPaneAnnouncementsTable">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Poster</th>
                      <th>Announcement Title</th>
                      <th>Date</th>
                      <th>Order</th>
                      <th>Publish Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {announcements.reduce<Announcement[]>((acc, a) => {
                      if (a.id && !acc.some(existing => existing.id === a.id)) {
                        acc.push(a);
                      }
                      return acc;
                    }, []).map(a => (
                      <tr key={a.id}>
                        <td><img src={a.image} className="table-thumb" alt={a.title} /></td>
                        <td>
                          <strong>{a.title}</strong><br />
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{a.shortDesc}</span>
                        </td>
                        <td>{a.date}</td>
                        <td><strong>#{a.order || 1}</strong></td>
                        <td>
                          <button
                            className={`btn btn-sm ${a.published !== false ? 'btn-primary' : 'btn-outline'}`}
                            onClick={() => onTogglePublishAnnouncement(a.id)}
                            style={{ padding: '3px 8px', fontSize: '0.75rem' }}
                          >
                            {a.published !== false ? 'Published' : 'Unpublished'}
                          </button>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '4px' }}>
                            <button
                              className="btn btn-sm btn-outline"
                              onClick={() => setEditingAnnouncement(a)}
                              style={{ color: 'var(--brand-sky)' }}
                            >
                              <i className="fa-solid fa-pen"></i> Edit
                            </button>
                            <button
                              className="btn btn-sm btn-outline"
                              onClick={() => {
                                if (confirm('Delete announcement?')) onDeleteAnnouncement(a.id);
                              }}
                              style={{ color: 'var(--brand-rose)' }}
                            >
                              <i className="fa-solid fa-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Tab 3: Advertisements Table */}
            {adminTab === 'bannersTable' && (
              <div className="admin-pane active" id="adminPaneBannersTable">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Image</th>
                      <th>Title</th>
                      <th>Tag</th>
                      <th>Contact</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {banners.map(b => (
                      <tr key={b.id}>
                        <td><img src={b.image} className="table-thumb" alt={b.title} /></td>
                        <td><strong>{b.title}</strong></td>
                        <td><span className="badge-tag promo">{b.tag}</span></td>
                        <td>{b.contactNumber}</td>
                        <td>
                          <button
                            className="btn btn-sm btn-outline"
                            onClick={() => {
                              if (confirm('Delete promotional banner?')) onDeleteBanner(b.id);
                            }}
                            style={{ color: 'var(--brand-rose)' }}
                          >
                            <i className="fa-solid fa-trash"></i> Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Tab 4: Add New Product Form */}
            {adminTab === 'newProduct' && (
              <div className="admin-pane active" id="adminPaneNewProduct">
                <form id="addNewProductForm" onSubmit={handleAddProductSubmit}>
                  <div className="form-group">
                    <label>Product Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Angle Sum Geometry Board"
                      value={newItemTitle}
                      onChange={e => setNewItemTitle(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Category *</label>
                    <select
                      className="form-control"
                      value={newItemCategory}
                      onChange={e => setNewItemCategory(e.target.value)}
                    >
                      <option value="Graph Boards">Graph Boards (LKR 5,000)</option>
                      <option value="Educational Geometry Boards">Educational Geometry Boards (LKR 1,600)</option>
                      <option value="Educational Mathematics Boards">Educational Mathematics Boards (LKR 1,600)</option>
                      <option value="Science Teaching Aids">Science Teaching Aids</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Price (LKR) *</label>
                    <input
                      type="number"
                      className="form-control"
                      placeholder="1600"
                      value={newItemPrice}
                      onChange={e => setNewItemPrice(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Stock Status</label>
                    <select
                      className="form-control"
                      value={newItemStock}
                      onChange={e => setNewItemStock(e.target.value)}
                    >
                      <option value="In Stock">In Stock</option>
                      <option value="Out of Stock">Out of Stock</option>
                      <option value="Pre-Order">Pre-Order</option>
                    </select>
                  </div>

                  {/* Dual Image Upload Chooser */}
                  <div className="form-group">
                    <label>Product Image Asset (Upload File or Enter Link)</label>
                    <div className="image-chooser-box" style={{ background: 'rgba(19, 27, 46, 0.6)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '14px' }}>
                      <label style={{ fontSize: '0.82rem', color: 'var(--brand-sky)', fontWeight: 700 }}>
                        Option 1: Upload & Auto-Compress Device File (JPG, JPEG, PNG, WebP)
                      </label>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/jpg"
                        className="form-control"
                        onChange={e => {
                          setNewItemImageError(null);
                          handleOptimizedFileUpload(
                            e,
                            (url, meta) => {
                              setNewItemImage(url);
                              setNewItemImageMeta(meta);
                            },
                            (err) => setNewItemImageError(err)
                          );
                        }}
                      />

                      {newItemImageError && (
                        <div style={{ color: '#f87171', fontSize: '0.82rem', marginTop: '6px', fontWeight: 600 }}>
                          <i className="fa-solid fa-triangle-exclamation"></i> {newItemImageError}
                        </div>
                      )}

                      <label style={{ fontSize: '0.82rem', color: 'var(--brand-sky)', marginTop: '10px', display: 'block', fontWeight: 700 }}>
                        Option 2: Image URL / Relative Link
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="/images/Product-01.jpg"
                        value={newItemImage}
                        onChange={e => {
                          setNewItemImage(e.target.value);
                          setNewItemImageMeta(null);
                          setNewItemImageError(null);
                        }}
                      />

                      <div className="img-preview-container" style={{ marginTop: '12px', display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <img src={newItemImage || '/images/Product-01.jpg'} className="img-preview-thumb" alt="Preview" style={{ width: '70px', height: '70px', objectFit: 'cover', borderRadius: '6px', border: '1px solid var(--border-color)' }} />
                        <div>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>Live Preview</span>
                          {newItemImageMeta ? (
                            <span style={{ fontSize: '0.78rem', color: 'var(--brand-emerald)', fontWeight: 700, display: 'block', marginTop: '2px' }}>
                              <i className="fa-solid fa-circle-check"></i> Optimized: {newItemImageMeta.formattedSize} ({newItemImageMeta.width} × {newItemImageMeta.height} px — {newItemImageMeta.format.toUpperCase()})
                            </span>
                          ) : (
                            <span style={{ fontSize: '0.78rem', color: 'var(--brand-gold)', display: 'block', marginTop: '2px' }}>
                              Target Size: 100KB – 300KB
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="form-group flex-align" style={{ display: 'flex', gap: '20px' }}>
                    <label>
                      <input
                        type="checkbox"
                        checked={newItemFeatured}
                        onChange={e => setNewItemFeatured(e.target.checked)}
                      />{' '}
                      Featured Product
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        checked={newItemBestSeller}
                        onChange={e => setNewItemBestSeller(e.target.checked)}
                      />{' '}
                      Best Seller
                    </label>
                  </div>
                  <div className="form-group">
                    <label>Full Description</label>
                    <textarea
                      className="form-control"
                      rows={3}
                      placeholder="Enter specifications..."
                      value={newItemDesc}
                      onChange={e => setNewItemDesc(e.target.value)}
                    ></textarea>
                  </div>
                  <div className="form-group">
                    <label>Learning Purpose & Objective</label>
                    <textarea
                      className="form-control"
                      rows={2}
                      placeholder="Helps students understand..."
                      value={newItemPurpose}
                      onChange={e => setNewItemPurpose(e.target.value)}
                    ></textarea>
                  </div>
                  <div className="form-group">
                    <label>Order Index</label>
                    <input
                      type="number"
                      className="form-control"
                      placeholder="e.g. 1 (Leave blank for default order)"
                      value={newItemOrderIndex}
                      onChange={e => setNewItemOrderIndex(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={isSaving}>
                    <i className={`fa-solid ${isSaving ? 'fa-spinner fa-spin' : 'fa-cloud-arrow-up'}`}></i>{' '}
                    {isSaving ? 'Saving Product to Firestore...' : 'Save Product to Database'}
                  </button>
                </form>
              </div>
            )}

            {/* Tab 5: Add New Announcement Form */}
            {adminTab === 'newAnnouncement' && (
              <div className="admin-pane active" id="adminPaneNewAnnouncement">
                <form id="addNewAncForm" onSubmit={handleAddAncSubmit}>
                  <div className="form-group">
                    <label>Announcement Title *</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Physics Revision Batch 2027"
                      value={newAncTitle}
                      onChange={e => setNewAncTitle(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Date / Schedule *</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. May 8, 2026"
                      value={newAncDate}
                      onChange={e => setNewAncDate(e.target.value)}
                      required
                    />
                  </div>

                  {/* Dual Image Upload Chooser */}
                  <div className="form-group">
                    <label>Poster Image Asset (Upload File or Enter Link)</label>
                    <div className="image-chooser-box" style={{ background: 'rgba(19, 27, 46, 0.6)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '14px' }}>
                      <label style={{ fontSize: '0.82rem', color: 'var(--brand-sky)', fontWeight: 700 }}>
                        Option 1: Upload Poster from Device (JPG, JPEG, PNG, WebP)
                      </label>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/jpg"
                        className="form-control"
                        onChange={e => {
                          setNewAncImageError(null);
                          handleOptimizedFileUpload(
                            e,
                            (url, meta) => {
                              setNewAncImage(url);
                              setNewAncImageMeta(meta);
                            },
                            (err) => setNewAncImageError(err)
                          );
                        }}
                      />

                      {newAncImageError && (
                        <div style={{ color: '#f87171', fontSize: '0.82rem', marginTop: '6px', fontWeight: 600 }}>
                          <i className="fa-solid fa-triangle-exclamation"></i> {newAncImageError}
                        </div>
                      )}

                      <label style={{ fontSize: '0.82rem', color: 'var(--brand-sky)', marginTop: '10px', display: 'block', fontWeight: 700 }}>
                        Option 2: Poster Image URL / Relative Link
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="/images/Announcement-01.jpg"
                        value={newAncImage}
                        onChange={e => {
                          setNewAncImage(e.target.value);
                          setNewAncImageMeta(null);
                          setNewAncImageError(null);
                        }}
                        required
                      />

                      <div className="img-preview-container" style={{ marginTop: '12px', display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <img src={newAncImage || '/images/Announcement-01.jpg'} className="img-preview-thumb" alt="Preview" style={{ width: '70px', height: '70px', objectFit: 'cover', borderRadius: '6px', border: '1px solid var(--border-color)' }} />
                        <div>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>Live Preview</span>
                          {newAncImageMeta ? (
                            <span style={{ fontSize: '0.78rem', color: 'var(--brand-emerald)', fontWeight: 700, display: 'block', marginTop: '2px' }}>
                              <i className="fa-solid fa-circle-check"></i> Optimized: {newAncImageMeta.formattedSize} ({newAncImageMeta.width} × {newAncImageMeta.height} px — {newAncImageMeta.format.toUpperCase()})
                            </span>
                          ) : (
                            <span style={{ fontSize: '0.78rem', color: 'var(--brand-gold)', display: 'block', marginTop: '2px' }}>
                              Target Size: 100KB – 300KB
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Short Description *</label>
                    <textarea
                      className="form-control"
                      rows={2}
                      placeholder="Announcement details..."
                      value={newAncDesc}
                      onChange={e => setNewAncDesc(e.target.value)}
                      required
                    ></textarea>
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={isSaving}>
                    <i className={`fa-solid ${isSaving ? 'fa-spinner fa-spin' : 'fa-paper-plane'}`}></i>{' '}
                    {isSaving ? 'Saving Announcement to Firestore...' : 'Save Announcement to Database'}
                  </button>
                </form>
              </div>
            )}

            {/* Tab 6: Add New Banner Form */}
            {adminTab === 'newBanner' && (
              <div className="admin-pane active" id="adminPaneNewBanner">
                <form onSubmit={handleAddBannerSubmit}>
                  <div className="form-group">
                    <label>Banner Campaign Title *</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Maths Made Fun & Easy!"
                      value={newBannerTitle}
                      onChange={e => setNewBannerTitle(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Subtitle / Tagline</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Sets & Logic Wooden Kit Campaign"
                      value={newBannerSubtitle}
                      onChange={e => setNewBannerSubtitle(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label>Campaign Tag</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Featured Campaign"
                      value={newBannerTag}
                      onChange={e => setNewBannerTag(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label>Banner Image Asset (Upload File or Enter Link)</label>
                    <div className="image-chooser-box" style={{ background: 'rgba(19, 27, 46, 0.6)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '14px' }}>
                      <label style={{ fontSize: '0.82rem', color: 'var(--brand-sky)', fontWeight: 700 }}>
                        Option 1: Upload Banner from Device (JPG, JPEG, PNG, WebP)
                      </label>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/jpg"
                        className="form-control"
                        onChange={e => {
                          setNewBannerImageError(null);
                          handleOptimizedFileUpload(
                            e,
                            (url, meta) => {
                              setNewBannerImage(url);
                              setNewBannerImageMeta(meta);
                            },
                            (err) => setNewBannerImageError(err)
                          );
                        }}
                      />

                      {newBannerImageError && (
                        <div style={{ color: '#f87171', fontSize: '0.82rem', marginTop: '6px', fontWeight: 600 }}>
                          <i className="fa-solid fa-triangle-exclamation"></i> {newBannerImageError}
                        </div>
                      )}

                      <label style={{ fontSize: '0.82rem', color: 'var(--brand-sky)', marginTop: '10px', display: 'block', fontWeight: 700 }}>
                        Option 2: Banner Image URL / Relative Link
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="/images/Advertisement-1.jpg"
                        value={newBannerImage}
                        onChange={e => {
                          setNewBannerImage(e.target.value);
                          setNewBannerImageMeta(null);
                          setNewBannerImageError(null);
                        }}
                      />

                      <div className="img-preview-container" style={{ marginTop: '12px', display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <img src={newBannerImage || '/images/Advertisement-1.jpg'} className="img-preview-thumb" alt="Preview" style={{ width: '70px', height: '70px', objectFit: 'cover', borderRadius: '6px', border: '1px solid var(--border-color)' }} />
                        <div>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>Live Preview</span>
                          {newBannerImageMeta ? (
                            <span style={{ fontSize: '0.78rem', color: 'var(--brand-emerald)', fontWeight: 700, display: 'block', marginTop: '2px' }}>
                              <i className="fa-solid fa-circle-check"></i> Optimized: {newBannerImageMeta.formattedSize} ({newBannerImageMeta.width} × {newBannerImageMeta.height} px — {newBannerImageMeta.format.toUpperCase()})
                            </span>
                          ) : (
                            <span style={{ fontSize: '0.78rem', color: 'var(--brand-gold)', display: 'block', marginTop: '2px' }}>
                              Target Size: 100KB – 300KB
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary">
                    <i className="fa-solid fa-rectangle-ad"></i> Create Banner Campaign
                  </button>
                </form>
              </div>
            )}

            {/* Tab 7: Admin Security Settings */}
            {adminTab === 'securityTab' && (
              <div className="admin-pane active" id="adminPaneSecurityTab">
                <form onSubmit={handlePasswordChangeSubmit}>
                  <h4 style={{ color: 'var(--brand-gold)', marginBottom: '6px' }}>
                    <i className="fa-solid fa-key"></i> Update Admin Account Password
                  </h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                    Re-authenticates with Firebase Authentication before updating your account password.
                  </p>

                  <div className="form-group">
                    <label htmlFor="currentAdminPassInput">Current Admin Password *</label>
                    <input
                      type="password"
                      id="currentAdminPassInput"
                      className="form-control"
                      placeholder="Enter current password (e.g. 35283sje@)"
                      value={currentAdminPass}
                      onChange={e => setCurrentAdminPass(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="newAdminPassInput">New Admin Password *</label>
                    <input
                      type="password"
                      id="newAdminPassInput"
                      className="form-control"
                      placeholder="Enter new password (min 6 characters)"
                      value={newAdminPass}
                      onChange={e => setNewAdminPass(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="confirmAdminPassInput">Confirm New Password *</label>
                    <input
                      type="password"
                      id="confirmAdminPassInput"
                      className="form-control"
                      placeholder="Confirm new password"
                      value={confirmAdminPass}
                      onChange={e => setConfirmAdminPass(e.target.value)}
                      required
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={isSaving}>
                    <i className={`fa-solid ${isSaving ? 'fa-spinner fa-spin' : 'fa-shield-check'}`}></i>{' '}
                    {isSaving ? 'Re-authenticating & Updating...' : 'Re-authenticate & Update Password'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
