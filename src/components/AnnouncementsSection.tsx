'use client';

import React, { useRef } from 'react';
import { Announcement } from '@/lib/store';

interface AnnouncementsSectionProps {
  announcements: Announcement[];
  onOpenPosterModal: (announcement: Announcement) => void;
}

export const AnnouncementsSection: React.FC<AnnouncementsSectionProps> = ({
  announcements,
  onOpenPosterModal,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: number) => {
    if (trackRef.current) {
      trackRef.current.scrollBy({ left: dir * 320, behavior: 'smooth' });
    }
  };

  const published = announcements.filter(a => a.published !== false);

  return (
    <section className="section announcements-section" id="announcements">
      <div className="container">
        <div className="section-header center reveal-on-scroll">
          <span className="section-badge">
            <i className="fa-solid fa-bullhorn"></i> Institutional News & Class Flyers
          </span>
          <h2 className="section-title">Institutional Announcements & Banners</h2>
          <p className="section-desc">
            Stay updated with class schedules, batch starting dates, and official announcements from Sathees Sir.
          </p>
        </div>

        <div className="announcements-slider-wrapper">
          <button
            className="slider-ctrl-btn prev"
            onClick={() => scroll(-1)}
            aria-label="Previous Announcement"
          >
            <i className="fa-solid fa-chevron-left"></i>
          </button>

          <div className="announcements-scroll-track" id="announcementsTrack" ref={trackRef}>
            {published.map(a => (
              <div key={a.id} className="anc-card">
                <div className="anc-img-box">
                  <img src={a.image} alt={a.title} className="anc-img" />
                  <div className="anc-date-badge">
                    <i className="fa-regular fa-calendar-check"></i> {a.date}
                  </div>
                </div>
                <div className="anc-body">
                  <h3 className="anc-title">{a.title}</h3>
                  <p className="anc-desc">{a.shortDesc}</p>
                  <button
                    className="btn btn-outline btn-sm full-width"
                    onClick={() => onOpenPosterModal(a)}
                  >
                    <i className="fa-solid fa-expand"></i> View Poster Details
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            className="slider-ctrl-btn next"
            onClick={() => scroll(1)}
            aria-label="Next Announcement"
          >
            <i className="fa-solid fa-chevron-right"></i>
          </button>
        </div>
      </div>
    </section>
  );
};
