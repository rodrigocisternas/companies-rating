import React, { useEffect, useState } from 'react';
import { getCompany, listRatings } from '../api';
import RatingsList from './RatingsList';
import RatingForm from './RatingForm';
import StarRating from './StarRating';

export default function CompanyDetails({ id, onBack, onUpdated }) {
  const [company, setCompany] = useState(null);
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const c = await getCompany(id);
      setCompany(c || null);
      const r = await listRatings(id);
      setRatings(r || []);
    } catch (e) {
      setError(e.message || 'Error loading company');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const onSaved = () => {
    load();
    if (onUpdated) onUpdated();
  };

  if (loading) return <div>Loading details...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!company) return <div>No company</div>;

  return (
    <div className="company-details">
      <div className="details-header">
        <button className="btn secondary" onClick={onBack} aria-label="Back to companies list">← Back to companies</button>
        <div className="details-title">
          <h2>{company.name}</h2>
          <div className="details-sub">{company.description}</div>
        </div>
      </div>

      <div className="company-stats">
        <StarRating value={company.averageRating || 0} readOnly={true} size={22} />
        <div className="company-rating">{(company.averageRating || 0).toFixed(2)} ({company.ratingCount} ratings)</div>
      </div>

      <section>
        <RatingForm companyId={id} onSaved={onSaved} />
      </section>
      <section>
        <h3>Ratings</h3>
        <RatingsList ratings={ratings} />
      </section>
    </div>
  );
}
