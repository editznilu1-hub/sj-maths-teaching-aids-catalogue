'use client';

import React from 'react';

export const InstitutionSection: React.FC = () => {
  return (
    <section className="section institution-section" id="tuition">
      <div className="container">
        <div className="section-header center reveal-on-scroll">
          <span className="section-badge">
            <i className="fa-solid fa-chalkboard"></i> Dual Educational Experience
          </span>
          <h2 className="section-title">Private Tuition Classes & Teaching Aid Development</h2>
          <p className="section-desc">
            Under the expert guidance of Sathees Sir, SJ Institution delivers comprehensive syllabus coverage alongside physical models that make abstract maths visual.
          </p>
        </div>

        <div className="inst-cards-grid">
          <div className="inst-feature-card reveal-on-scroll">
            <div className="inst-icon">
              <i className="fa-solid fa-user-graduate"></i>
            </div>
            <h3>1. Private Tuition & Exam Coaching</h3>
            <p>
              Structured Mathematics and Science classes for school students (Grades 6 to 11 O/L and Combined Mathematics A/L). Focused on problem-solving techniques and exam past paper drills.
            </p>
          </div>

          <div className="inst-feature-card reveal-on-scroll">
            <div className="inst-icon blue">
              <i className="fa-solid fa-lightbulb"></i>
            </div>
            <h3>2. Educational Teaching Aids Store</h3>
            <p>
              In-house designed & handcrafted physical learning boards—including switch-activated LED coordinate display boards and wooden polygon sets—for classrooms and home study.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
