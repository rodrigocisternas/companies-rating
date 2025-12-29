import React from 'react';
import StarRating from './StarRating';

export default function RatingsList({ ratings }) {
  if (!ratings || ratings.length === 0) return <div>No ratings yet</div>;
  return (
    <ul className="ratings-list">
      {ratings.map(r => (
        <li key={r.id} className="rating-item">
          <div className="rating-header">
            <StarRating value={r.score} readOnly={true} size={18} />
            <div className="rating-badge">{r.currentEmployee ? 'current' : 'former'}</div>
          </div>
          {r.comment && <div className="rating-comment">{r.comment}</div>}
          <div className="rating-meta">{new Date(r.createdAt).toLocaleString()}</div>
        </li>
      ))}
    </ul>
  );
}
