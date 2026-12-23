import React, { useEffect, useState } from 'react';
import { Mascot } from './Icons.jsx';

const DOTS = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2;
  const dist = 54 + (i % 3) * 26;
  const colors = ['#FF6B35', '#F59E0B', '#38BDF8', '#FB7185', '#34D399', '#A855F7'];
  return {
    dx: `${Math.round(Math.cos(angle) * dist)}px`,
    dy: `${Math.round(Math.sin(angle) * dist)}px`,
    color: colors[i % colors.length],
    delay: `${(i % 4) * 40}ms`
  };
});

export default function SessionSummary({ correct, wrong, title = 'Hoàn thành phiên học!', onBack }) {
  const [shownCorrect, setShownCorrect] = useState(0);
  const [shownWrong, setShownWrong] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const duration = 650;
    let raf;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      setShownCorrect(Math.round(correct * p));
      setShownWrong(Math.round(wrong * p));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [correct, wrong]);

  const total = correct + wrong;
  const pct = total > 0 ? Math.round((correct / total) * 100) : 100;

  return (
    <div className="bg-summary" style={{ minHeight: '75dvh', display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'center', padding: 12 }}>
      <div className="celebrate-wrap">
        {DOTS.map((d, idx) => (
          <span
            key={idx}
            className="celebrate-dot"
            style={{
              background: d.color,
              '--dx': d.dx,
              '--dy': d.dy,
              animationDelay: d.delay
            }}
          />
        ))}
        <Mascot mood="happy" size={92} />
      </div>

      <h2 style={{ fontSize: 26, fontWeight: 900, margin: '0 0 6px' }}>{title}</h2>
      <p style={{ color: 'var(--text-muted)', margin: '0 0 20px', fontWeight: 700 }}>
        Tỷ lệ chính xác: <strong style={{ color: 'var(--accent)' }}>{pct}%</strong>
      </p>

      <div className="stat-grid">
        <div className="stat-box" style={{ borderColor: 'var(--correct)' }}>
          <div className="stat-num" style={{ color: 'var(--correct)' }}>{shownCorrect}</div>
          <div className="stat-label">✓ Trả lời đúng</div>
        </div>
        <div className="stat-box" style={{ borderColor: 'var(--wrong)' }}>
          <div className="stat-num" style={{ color: 'var(--wrong)' }}>{shownWrong}</div>
          <div className="stat-label">✕ Cần ôn lại</div>
        </div>
      </div>

      <button type="button" className="btn-3d btn-primary btn-full" onClick={onBack}>
        Quay về màn hình học
      </button>
    </div>
  );
}
