import React, { useMemo } from 'react';
import { computeStats } from '../lib/srs.js';

export default function StatsView({ state }) {
  const stats = useMemo(
    () => computeStats(state.cardStates, state.reviewLogs, state.senses, state.words),
    [state.cardStates, state.reviewLogs, state.senses, state.words]
  );

  const maxWeekly = Math.max(5, ...stats.weeklyData.map((w) => w.count));

  return (
    <div>
      <h2 style={{ fontSize: 22, fontWeight: 900, margin: '0 0 14px' }}>Thống kê học tập</h2>

      <div className="stat-grid">
        <div className="stat-box">
          <div className="stat-num">🔥 {stats.streak}</div>
          <div className="stat-label">Chuỗi ngày học</div>
        </div>
        <div className="stat-box">
          <div className="stat-num" style={{ color: 'var(--correct)' }}>{stats.masteredWordsCount}</div>
          <div className="stat-label">Từ đã thành thạo</div>
        </div>
        <div className="stat-box">
          <div className="stat-num" style={{ color: 'var(--der)' }}>
            {stats.recallRate7d !== null ? `${stats.recallRate7d}%` : '—'}
          </div>
          <div className="stat-label">Nhớ sau 7 ngày</div>
        </div>
        <div className="stat-box">
          <div className="stat-num" style={{ color: 'var(--mode-gender)' }}>
            {stats.avgTimeNewSec !== null ? `${stats.avgTimeNewSec}s` : '—'}
          </div>
          <div className="stat-label">TG trung bình / từ mới</div>
        </div>
      </div>

      {/* Weekly Chart (pure SVG) */}
      <div className="card">
        <h3 style={{ fontSize: 16, fontWeight: 900, margin: '0 0 12px' }}>Số từ ôn đúng theo tuần</h3>
        <svg viewBox="0 0 320 150" width="100%" height="150" aria-label="Biểu đồ số từ theo tuần">
          {stats.weeklyData.map((w, i) => {
            const barH = Math.max(6, Math.round((w.count / maxWeekly) * 95));
            const x = 22 + i * 74;
            const y = 115 - barH;
            return (
              <g key={w.label}>
                <rect x={x} y={y} width="46" height={barH} rx="10" fill={i === 3 ? 'var(--accent)' : 'var(--der)'} />
                <text x={x + 23} y={y - 6} textAnchor="middle" fontSize="13" fontWeight="800" fill="var(--text)">
                  {w.count}
                </text>
                <text x={x + 23} y="138" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-muted)">
                  {w.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
          <span style={{ color: 'var(--text-muted)', fontWeight: 700 }}>Tổng số từ</span>
          <strong>{stats.totalWords}</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
          <span style={{ color: 'var(--text-muted)', fontWeight: 700 }}>Tổng số nghĩa (Sense)</span>
          <strong>{stats.totalSenses}</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
          <span style={{ color: 'var(--text-muted)', fontWeight: 700 }}>Lượt ôn hôm nay</span>
          <strong>{stats.todayReviews}</strong>
        </div>
      </div>
    </div>
  );
}
