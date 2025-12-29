import React, { useEffect, useState } from 'react';
import { listCompanies } from '../api';
import StarRating from './StarRating';

export default function Home({ onSelectCompany }) {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await listCompanies();
        setCompanies(res.data || []);
      } catch (e) {
        setError(e.message || 'Error loading companies');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // ensure companies is an array before using array methods
  const totalVotes = Array.isArray(companies) ? companies.reduce((acc, c) => acc + (c.ratingCount || 0), 0) : 0;

  return (
    <div className="home-view">
      <section className="intro card">
        <h2>Welcome to Companies Rating</h2>
        <p>
          This site lets current and former employees rate companies from 1 to 5. Use the dashboard
          to see how many votes each company has, the average rating, and click a company to read
          detailed ratings or submit your own.
        </p>
        <div className="home-stats">
          <div className="stat">
            <div className="stat-value">{companies.length}</div>
            <div className="stat-label">Companies</div>
          </div>
          <div className="stat">
            <div className="stat-value">{totalVotes}</div>
            <div className="stat-label">Total votes</div>
          </div>
        </div>
      </section>

      <section className="card-grid">
        {loading && <div>Loading companies...</div>}
        {error && <div className="error">{error}</div>}

        {companies.map(c => (
          <article key={c.id} className="stat-card card" onClick={() => onSelectCompany && onSelectCompany(c.id)} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter') onSelectCompany && onSelectCompany(c.id); }}>
            <div className="stat-card-header">
              <div className="stat-card-title">{c.name}</div>
              <div className="stat-card-rating">
                <StarRating value={c.averageRating || 0} readOnly={true} size={18} />
              </div>
            </div>
            <div className="stat-card-body">
              <div className="stat-number">{c.ratingCount || 0}</div>
              <div className="stat-label-small">votes</div>
              <div className="stat-avg">Avg: {(c.averageRating || 0).toFixed(2)}</div>
            </div>
            <div className="stat-card-footer">Click to view details</div>
          </article>
        ))}
      </section>
    </div>
  );
}
