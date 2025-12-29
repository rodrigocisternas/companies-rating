import React, { useState } from 'react';
import { addRating } from '../api';
import StarRating from './StarRating';

function isValidEmail(email) {
  // simple regex for basic validation
  return /\S+@\S+\.\S+/.test(email);
}

export default function RatingForm({ companyId, onSaved }) {
  const [score, setScore] = useState(5);
  const [email, setEmail] = useState('');
  const [currentEmployee, setCurrentEmployee] = useState(false);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!email || !isValidEmail(email)) {
      setError('Please provide a valid email address');
      return;
    }

    setLoading(true);
    try {
      const payload = { score: Number(score), currentEmployee, comment, email };
      const created = await addRating(companyId, payload);
      setComment('');
      setScore(5);
      setCurrentEmployee(false);
      setEmail('');
      setSuccess(true);
      if (onSaved) onSaved(created);
      // hide success after a short time
      setTimeout(() => setSuccess(false), 2500);
    } catch (err) {
      setError(err.response?.data || err.message || 'Error saving rating');
    } finally {
      setLoading(false);
    }
  };

  const clear = () => {
    setScore(5);
    setCurrentEmployee(false);
    setComment('');
    setEmail('');
    setError(null);
    setSuccess(false);
  };

  return (
    <form className="rating-form card" onSubmit={submit} aria-labelledby={`rate-${companyId}`}>
      <div className="rating-form-header">
        <h4 id={`rate-${companyId}`}>Give a rating</h4>
        <div className="rating-form-sub">Share a short (anonymous) rating — your voice matters</div>
      </div>

      <div className="rating-input-row">
        <label className="label">Score</label>
        <div className="rating-control">
          <StarRating value={score} onChange={(v) => setScore(v)} size={56} ariaLabel="Score" />
          <div className="rating-value">{score} / 5</div>
        </div>
      </div>

      <div className="form-row">
        <label className="label">Email (required)</label>
        <input className="input" type="email" placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)} required />
      </div>

      <div className="form-row checkbox-row">
        <label className="checkbox-label">
          <input type="checkbox" checked={currentEmployee} onChange={e => setCurrentEmployee(e.target.checked)} />
          <span>I'm a current employee</span>
        </label>
      </div>

      <div className="form-row">
        <label className="label">Comment (optional)</label>
        <textarea className="textarea" placeholder="Share a short (anonymous) comment" value={comment} onChange={e => setComment(e.target.value)} />
      </div>

      {error && <div className="error">{error}</div>}
      {success && <div className="success-message" role="status">Rating saved!</div>}

      <div className="form-actions spaced">
        <button type="button" className="btn secondary" onClick={clear} disabled={loading}>Clear</button>
        <button type="submit" className="btn primary" disabled={loading} aria-disabled={loading}>
          {loading ? <span className="spinner" aria-hidden="true"></span> : 'Submit Rating'}
        </button>
      </div>
    </form>
  );
}
