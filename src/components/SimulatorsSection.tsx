'use client';

import React, { useState, useEffect, useRef } from 'react';

export const SimulatorsSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'linear' | 'parabola' | 'hexagon'>('linear');

  // Linear Switches
  const [linearSwitches, setLinearSwitches] = useState({
    ch1: true, // y = -2x
    ch2: true, // y = x + 3
    ch3: true, // y = x
    ch4: true, // y = 0.5x
  });

  // Parabola Switches
  const [parabolaSwitches, setParabolaSwitches] = useState({
    ch1: true, // y = 0.25x² + 8
    ch2: true, // y = x²
    ch3: true, // y = x² - 3
    ch4: true, // y = -x² + 7
  });

  // Hexagon Animation State
  const [animOffset, setAnimOffset] = useState(0);
  const isAnimatingRef = useRef(false);

  const linearCanvasRef = useRef<HTMLCanvasElement>(null);
  const parabolaCanvasRef = useRef<HTMLCanvasElement>(null);
  const hexagonCanvasRef = useRef<HTMLCanvasElement>(null);

  // Draw Linear Sim
  useEffect(() => {
    if (activeTab !== 'linear') return;
    const canvas = linearCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width, h = canvas.height, cx = w / 2, cy = h / 2 + 30, scale = 40;
    ctx.fillStyle = '#090E1A'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1;
    for (let x = 0; x < w; x += scale) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += scale) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.strokeStyle = '#64748B'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx, 10); ctx.lineTo(cx, h - 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, cy); ctx.lineTo(w - 10, cy); ctx.stroke();

    const drawLineEq = (slope: number, intercept: number, color: string, isChecked: boolean) => {
      if (!isChecked) return;
      ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.shadowColor = color; ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(cx + (-6) * scale, cy - (slope * (-6) + intercept) * scale);
      ctx.lineTo(cx + (6) * scale, cy - (slope * (6) + intercept) * scale);
      ctx.stroke(); ctx.restore();
    };

    drawLineEq(-2, 0, '#FF4D6D', linearSwitches.ch1);
    drawLineEq(1, 3, '#4895EF', linearSwitches.ch2);
    drawLineEq(1, 0, '#06D6A0', linearSwitches.ch3);
    drawLineEq(0.5, 0, '#FFB703', linearSwitches.ch4);
  }, [activeTab, linearSwitches]);

  // Draw Parabola Sim
  useEffect(() => {
    if (activeTab !== 'parabola') return;
    const canvas = parabolaCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width, h = canvas.height, cx = w / 2, cy = h / 2 + 80, scale = 32;
    ctx.fillStyle = '#090E1A'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1;
    for (let x = 0; x < w; x += scale) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += scale) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.strokeStyle = '#64748B'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx, 10); ctx.lineTo(cx, h - 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, cy); ctx.lineTo(w - 10, cy); ctx.stroke();

    const drawCurve = (func: (x: number) => number, color: string, isChecked: boolean) => {
      if (!isChecked) return;
      ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.shadowColor = color; ctx.shadowBlur = 14;
      ctx.beginPath(); let first = true;
      for (let x = -5; x <= 5; x += 0.1) {
        const py = cy - func(x) * scale;
        const px = cx + x * scale;
        if (first) { ctx.moveTo(px, py); first = false; } else { ctx.lineTo(px, py); }
      }
      ctx.stroke(); ctx.restore();
    };

    drawCurve(x => 0.25 * x * x + 8, '#F72585', parabolaSwitches.ch1);
    drawCurve(x => x * x, '#06D6A0', parabolaSwitches.ch2);
    drawCurve(x => x * x - 3, '#F4A261', parabolaSwitches.ch3);
    drawCurve(x => -x * x + 7, '#FF4D6D', parabolaSwitches.ch4);
  }, [activeTab, parabolaSwitches]);

  // Draw Hexagon Sim
  useEffect(() => {
    if (activeTab !== 'hexagon') return;
    const canvas = hexagonCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width, h = canvas.height, cx = w / 2, cy = h / 2 + 10, r = 160;
    ctx.fillStyle = '#1D140B'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#3A2717'; ctx.lineWidth = 8; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#D4A373'; ctx.font = '22px Outfit, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ஒழுங்கான அறுகோணி', cx, 46);

    const vertices: { x: number; y: number }[] = [];
    for (let i = 0; i < 6; i++) {
      const angle = (i * 60 - 30) * Math.PI / 180;
      vertices.push({ x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) });
    }

    ctx.strokeStyle = '#D4A373'; ctx.lineWidth = 5; ctx.beginPath();
    ctx.moveTo(vertices[0].x, vertices[0].y);
    for (let i = 1; i < 6; i++) { ctx.lineTo(vertices[i].x, vertices[i].y); }
    ctx.closePath(); ctx.stroke();

    const cornerColors = ['#06D6A0', '#FF4D6D', '#4895EF', '#000000', '#FFB703', '#94A3B8'];
    for (let i = 0; i < 6; i++) {
      const v = vertices[i], prevV = vertices[(i + 5) % 6], nextV = vertices[(i + 1) % 6];
      const a1 = Math.atan2(prevV.y - v.y, prevV.x - v.x), a2 = Math.atan2(nextV.y - v.y, nextV.x - v.x);
      const shift = animOffset;
      const dx = Math.cos((i * 60 - 30) * Math.PI / 180) * shift;
      const dy = Math.sin((i * 60 - 30) * Math.PI / 180) * shift;

      ctx.save(); ctx.fillStyle = cornerColors[i]; ctx.beginPath();
      ctx.moveTo(v.x + dx, v.y + dy); ctx.arc(v.x + dx, v.y + dy, 45, a1, a2, false);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#FFB703'; ctx.beginPath(); ctx.arc(v.x + dx, v.y + dy, 7, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }, [activeTab, animOffset]);

  const toggleHexagonAnim = () => {
    if (isAnimatingRef.current) return;
    isAnimatingRef.current = true;
    let offset = 0;
    let dir = 1;

    const interval = setInterval(() => {
      offset += dir * 2;
      if (offset >= 25) dir = -1;
      if (offset <= 0) {
        offset = 0;
        isAnimatingRef.current = false;
        clearInterval(interval);
      }
      setAnimOffset(offset);
    }, 20);
  };

  return (
    <section className="section simulator-section" id="simulators">
      <div className="container">
        <div className="section-header center">
          <span className="section-badge">
            <i className="fa-solid fa-laptop-code"></i> Live Virtual Demos
          </span>
          <h2 className="section-title">Try Virtual LED Display Boards</h2>
          <p className="section-desc">
            Test switch controls and coordinate graphs virtually on your screen!
          </p>
        </div>

        <div className="simulator-wrapper">
          <div className="simulator-tabs">
            <button
              className={`sim-tab-btn ${activeTab === 'linear' ? 'active' : ''}`}
              onClick={() => setActiveTab('linear')}
            >
              <i className="fa-solid fa-chart-line"></i> Linear LED Graph Simulator
            </button>
            <button
              className={`sim-tab-btn ${activeTab === 'parabola' ? 'active' : ''}`}
              onClick={() => setActiveTab('parabola')}
            >
              <i className="fa-solid fa-wave-square"></i> Quadratic LED Graph Simulator
            </button>
            <button
              className={`sim-tab-btn ${activeTab === 'hexagon' ? 'active' : ''}`}
              onClick={() => setActiveTab('hexagon')}
            >
              <i className="fa-solid fa-draw-polygon"></i> Hexagon Geometry Simulator
            </button>
          </div>

          {/* Simulator View 1: Linear Graph */}
          {activeTab === 'linear' && (
            <div className="sim-content-pane active">
              <div className="sim-grid-layout">
                <div className="sim-canvas-box">
                  <canvas ref={linearCanvasRef} width={550} height={550} id="canvasLinear" />
                </div>
                <div className="sim-controls-box">
                  <h3><i className="fa-solid fa-toggle-on"></i> Switch Switchboard Panel</h3>
                  <p>Toggle LED line channels on the Cartesian coordinate system:</p>

                  <div className="switches-list">
                    <div className="switch-row">
                      <label className="switch">
                        <input
                          type="checkbox"
                          checked={linearSwitches.ch1}
                          onChange={e => setLinearSwitches(s => ({ ...s, ch1: e.target.checked }))}
                        />
                        <span className="slider round"></span>
                      </label>
                      <span className="switch-label" style={{ color: '#FF4D6D' }}>
                        Channel 1: Red LED (y = -2x)
                      </span>
                    </div>

                    <div className="switch-row">
                      <label className="switch">
                        <input
                          type="checkbox"
                          checked={linearSwitches.ch2}
                          onChange={e => setLinearSwitches(s => ({ ...s, ch2: e.target.checked }))}
                        />
                        <span className="slider round"></span>
                      </label>
                      <span className="switch-label" style={{ color: '#4895EF' }}>
                        Channel 2: Blue LED (y = x + 3)
                      </span>
                    </div>

                    <div className="switch-row">
                      <label className="switch">
                        <input
                          type="checkbox"
                          checked={linearSwitches.ch3}
                          onChange={e => setLinearSwitches(s => ({ ...s, ch3: e.target.checked }))}
                        />
                        <span className="slider round"></span>
                      </label>
                      <span className="switch-label" style={{ color: '#06D6A0' }}>
                        Channel 3: Green LED (y = x)
                      </span>
                    </div>

                    <div className="switch-row">
                      <label className="switch">
                        <input
                          type="checkbox"
                          checked={linearSwitches.ch4}
                          onChange={e => setLinearSwitches(s => ({ ...s, ch4: e.target.checked }))}
                        />
                        <span className="slider round"></span>
                      </label>
                      <span className="switch-label" style={{ color: '#FFB703' }}>
                        Channel 4: Yellow LED (y = ½x)
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Simulator View 2: Parabola Graph */}
          {activeTab === 'parabola' && (
            <div className="sim-content-pane active">
              <div className="sim-grid-layout">
                <div className="sim-canvas-box">
                  <canvas ref={parabolaCanvasRef} width={550} height={550} id="canvasParabola" />
                </div>
                <div className="sim-controls-box">
                  <h3><i className="fa-solid fa-toggle-on"></i> Curve Switchboard Panel</h3>
                  <p>Toggle LED parabola channels for quadratic equation transformations:</p>

                  <div className="switches-list">
                    <div className="switch-row">
                      <label className="switch">
                        <input
                          type="checkbox"
                          checked={parabolaSwitches.ch1}
                          onChange={e => setParabolaSwitches(s => ({ ...s, ch1: e.target.checked }))}
                        />
                        <span className="slider round"></span>
                      </label>
                      <span className="switch-label" style={{ color: '#F72585' }}>
                        Channel 1: Pink LED (y = ¼x² + 8)
                      </span>
                    </div>

                    <div className="switch-row">
                      <label className="switch">
                        <input
                          type="checkbox"
                          checked={parabolaSwitches.ch2}
                          onChange={e => setParabolaSwitches(s => ({ ...s, ch2: e.target.checked }))}
                        />
                        <span className="slider round"></span>
                      </label>
                      <span className="switch-label" style={{ color: '#06D6A0' }}>
                        Channel 2: Green LED (y = x²)
                      </span>
                    </div>

                    <div className="switch-row">
                      <label className="switch">
                        <input
                          type="checkbox"
                          checked={parabolaSwitches.ch3}
                          onChange={e => setParabolaSwitches(s => ({ ...s, ch3: e.target.checked }))}
                        />
                        <span className="slider round"></span>
                      </label>
                      <span className="switch-label" style={{ color: '#F4A261' }}>
                        Channel 3: Orange LED (y = x² - 3)
                      </span>
                    </div>

                    <div className="switch-row">
                      <label className="switch">
                        <input
                          type="checkbox"
                          checked={parabolaSwitches.ch4}
                          onChange={e => setParabolaSwitches(s => ({ ...s, ch4: e.target.checked }))}
                        />
                        <span className="slider round"></span>
                      </label>
                      <span className="switch-label" style={{ color: '#FF4D6D' }}>
                        Channel 4: Red LED (y = -x² + 7)
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Simulator View 3: Hexagon Geometry */}
          {activeTab === 'hexagon' && (
            <div className="sim-content-pane active">
              <div className="sim-grid-layout">
                <div className="sim-canvas-box">
                  <canvas ref={hexagonCanvasRef} width={550} height={550} id="canvasHexagon" />
                </div>
                <div className="sim-controls-box">
                  <h3><i className="fa-solid fa-draw-polygon"></i> ஒழுங்கான அறுகோணி (Regular Hexagon)</h3>
                  <p>Demonstrates interior angle calculation: (6-2) × 180° / 6 = 120°.</p>
                  <button className="btn btn-primary full-width" onClick={toggleHexagonAnim}>
                    <i className="fa-solid fa-puzzle-piece"></i> Animate Removable Corner Pieces
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
