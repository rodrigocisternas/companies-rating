import React, { useEffect, useState } from 'react';
import { listCompanies, topCompanies as apiTopCompanies, recentRatings as apiRecentRatings } from '../api';
import { Bar } from 'react-chartjs-2';
import 'chart.js/auto';
import StarRating from './StarRating';

const Dashboard = ({ onSelectCompany }) => {
  const [companies, setCompanies] = useState([]);
  const [topCompanies, setTopCompanies] = useState([]);
  const [recentRatings, setRecentRatings] = useState([]);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('ratingCount,desc');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(8);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(false);
  const [jumpTo, setJumpTo] = useState('');

  useEffect(() => {
    fetchTopAndRecent();
  }, []);

  useEffect(() => {
    fetchPage();
  }, [page, search, sort, size]);

  const fetchTopAndRecent = async () => {
    try {
      const [topRes, recentRes] = await Promise.all([
        apiTopCompanies(5),
        apiRecentRatings(10)
      ]);
      setTopCompanies(topRes || []);
      setRecentRatings(recentRes || []);
    } catch (e) {
      setTopCompanies([]);
      setRecentRatings([]);
    }
  };

  const fetchPage = async () => {
    setLoading(true);
    try {
      const res = await listCompanies({ page, size, search, sort });
      const arr = res.data || [];
      setCompanies(Array.isArray(arr) ? arr : []);
      if (res.meta && res.meta.totalPages !== undefined) {
        setTotalPages(res.meta.totalPages);
        setTotalElements(res.meta.totalElements || 0);
      } else {
        setTotalPages(0);
        setTotalElements(0);
      }
    } catch (e) {
      setCompanies([]);
    } finally {
      setLoading(false);
    }
  };

  const safeCompanies = Array.isArray(companies) ? companies : [];
  const chartSlice = safeCompanies.slice(0, 8);
  const chartLabels = chartSlice.map(c => c.name);
  const chartDataValues = chartSlice.map(c => c.ratingCount || 0);

  const data = {
    labels: chartLabels,
    datasets: [
      {
        label: 'Votos',
        data: chartDataValues,
        backgroundColor: 'rgba(54,162,235,0.6)'
      }
    ]
  };

  // render page buttons with basic truncation when too many pages
  const renderPageButtons = () => {
    if (!totalPages || totalPages <= 1) return null;
    const buttons = [];
    const maxButtons = 7;
    const start = Math.max(0, Math.min(page - 3, Math.max(0, totalPages - maxButtons)));
    const end = Math.min(totalPages, start + maxButtons);
    for (let p = start; p < end; p++) {
      buttons.push(
        <button key={p} className={`page-btn ${p === page ? 'active' : ''}`} onClick={() => setPage(p)} aria-current={p === page}>{p + 1}</button>
      );
    }
    return (
      <div className="pagination" role="navigation" aria-label="Page navigation">
        <button onClick={() => setPage(0)} disabled={page === 0} className="page-control">First</button>
        <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page <= 0} className="page-control">Prev</button>
        {buttons}
        <button onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={totalPages && page >= totalPages - 1} className="page-control">Next</button>
        <button onClick={() => setPage(totalPages - 1)} disabled={page === totalPages - 1} className="page-control">Last</button>
      </div>
    );
  };

  return (
    <div className="dashboard" style={{ padding: 12 }}>
      <div className="dashboard-header">
        <h2>Dashboard</h2>
        <div className="dashboard-toolbar card">
          <input
            placeholder="Buscar compañías..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(0); }}
            className="dashboard-search"
            aria-label="Buscar compañías"
          />
          <select className="dashboard-select" value={sort} onChange={e => setSort(e.target.value)}>
            <option value="ratingCount,desc">Más votos</option>
            <option value="ratingCount,asc">Menos votos</option>
            <option value="averageRating,desc">Mejor promedio</option>
            <option value="averageRating,asc">Peor promedio</option>
            <option value="name,asc">Nombre A-Z</option>
            <option value="name,desc">Nombre Z-A</option>
          </select>
          <select className="dashboard-select" value={size} onChange={e => { setSize(parseInt(e.target.value, 10)); setPage(0); }}>
            <option value={4}>4</option>
            <option value={8}>8</option>
            <option value={12}>12</option>
          </select>
        </div>
      </div>

      <div className="dashboard-main" style={{ display: 'flex', gap: 20, marginTop: 14 }}>
        <div className="dashboard-left" style={{ flex: 2 }}>
          <div className="dashboard-chart card">
            <Bar data={data} />
          </div>

          <div className="dashboard-grid">
            {loading && <div className="hint">Loading...</div>}
            {!loading && companies.length === 0 && <div className="hint">No companies found</div>}
            {companies.map(c => (
              <article key={c.id} className="dashboard-card card" onClick={() => onSelectCompany && onSelectCompany(c.id)} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter') onSelectCompany && onSelectCompany(c.id); }}>
                <div className="dashboard-card-header">
                  <div className="dashboard-card-title">{c.name}</div>
                  <div className="dashboard-card-rating">
                    <StarRating value={c.averageRating || 0} readOnly={true} size={18} />
                  </div>
                </div>
                <div className="dashboard-card-body">
                  <p className="dashboard-card-desc">{c.description}</p>
                </div>
                <div className="dashboard-card-footer">
                  <div className="dashboard-card-stats">{(c.averageRating || 0).toFixed(2)} ({c.ratingCount})</div>
                </div>
              </article>
            ))}
          </div>

          <div className="dashboard-footer card" style={{ marginTop: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {renderPageButtons()}
              <div className="page-meta">Showing {totalElements} companies — Page {page + 1} {totalPages ? `of ${totalPages}` : ''}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <label style={{ fontSize: 13, color: '#64748b' }}>Jump to</label>
              <input className="dashboard-search" style={{ width: 84, padding: 8 }} placeholder="#" value={jumpTo} onChange={e => setJumpTo(e.target.value.replace(/[^0-9]/g, ''))} />
              <button className="page-control" onClick={() => { const p = Math.max(1, Math.min(totalPages, Number(jumpTo))); if (p) { setPage(p - 1); setJumpTo(''); } }}>Go</button>
            </div>
          </div>
        </div>

        <aside className="dashboard-side" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="card">
            <h4>Top companies</h4>
            <ul className="top-list">
              {topCompanies.map(c => (
                <li key={c.id} className="top-item" onClick={() => onSelectCompany && onSelectCompany(c.id)}>
                  <div className="top-name">{c.name}</div>
                  <div className="top-meta">{c.ratingCount} votos · {(c.averageRating || 0).toFixed(2)}</div>
                </li>
              ))}
            </ul>
          </div>

          <div className="card">
            <h4>Recent ratings</h4>
            <ul className="recent-list">
              {recentRatings.length === 0 && <li>No recent ratings</li>}
              {recentRatings.map((r, i) => (
                <li key={i} className="recent-item">{r.comment ? `${r.comment} — ` : ''}{r.score} ⭐ — {r.createdAt ? new Date(r.createdAt).toLocaleString() : ''}</li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Dashboard;
