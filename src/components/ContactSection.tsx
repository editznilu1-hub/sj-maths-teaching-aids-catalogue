'use client';

import React, { useState } from 'react';
import { Product, getWhatsAppOrderUrl } from '@/lib/store';

interface ContactSectionProps {
  products: Product[];
}

export const ContactSection: React.FC<ContactSectionProps> = ({ products }) => {
  const [selectedProductCode, setSelectedProductCode] = useState('SJ-001');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const url = getWhatsAppOrderUrl(selectedProductCode, products);
    window.open(url, '_blank');
  };

  return (
    <section className="section contact-section" id="contact">
      <div className="container">
        <div className="contact-card-box reveal-on-scroll">
          <div className="grid-2-col">
            <div className="contact-info-side">
              <img src="/images/Logo.png" alt="SJ Institution Logo" style={{ height: '54px', marginBottom: '16px' }} />
              <h3>Contact & Direct Orders</h3>
              <p>For tuition class inquiries or teaching aid orders, get in touch with us directly on WhatsApp:</p>

              <div style={{ margin: '24px 0' }}>
                <p><strong>Hotline:</strong> 078 9095038</p>
                <p><strong>Location:</strong> SJ Science & Maths Institution, Periya Kallar, Sri Lanka</p>
              </div>

              <a
                href="https://wa.me/94789095038?text=Hello%20SJ%20Science%20%26%20Maths%20Institution,%0A%0AI%20am%20interested%20in%20ordering%20teaching%20aids."
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp full-width"
              >
                <i className="fa-brands fa-whatsapp"></i> Chat Direct on WhatsApp (078 9095038)
              </a>
            </div>

            <div className="contact-form-side">
              <h3>Quick Order Inquiry</h3>
              <form id="inquiryForm" onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="inqName">Your Name / School *</label>
                  <input type="text" id="inqName" className="form-control" placeholder="e.g. Mr. Perera" required />
                </div>
                <div className="form-group">
                  <label htmlFor="inqPhone">Phone Number *</label>
                  <input type="tel" id="inqPhone" className="form-control" placeholder="078 9095038" required />
                </div>
                <div className="form-group">
                  <label htmlFor="inqProduct">Select Product</label>
                  <select
                    id="inqProduct"
                    className="form-control"
                    value={selectedProductCode}
                    onChange={e => setSelectedProductCode(e.target.value)}
                  >
                    {products.map(p => (
                      <option key={p.id} value={p.productCode}>
                        {p.productCode}: {p.name} ({p.priceFormatted})
                      </option>
                    ))}
                  </select>
                </div>
                <button type="submit" className="btn btn-whatsapp full-width">
                  <i className="fa-brands fa-whatsapp"></i> Order via WhatsApp
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
