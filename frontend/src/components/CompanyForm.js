import React, { useState } from 'react';
import { createCompany } from '../api';

export default function CompanyForm({ onCreated }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const created = await createCompany({ name, description });
      setName('');
      setDescription('');
      if (onCreated) onCreated(created);
    } catch (err) {
      setError(err.response?.data || err.message || 'Error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="company-form card" onSubmit={submit}>
      <h3>Create company</h3>
      <div className="form-row">
        <input className="input" placeholder="Name" value={name} onChange={e => setName(e.target.value)} required />
      </div>
      <div className="form-row">
        <textarea className="textarea" placeholder="Description" value={description} onChange={e => setDescription(e.target.value)} />
      </div>
      {error && <div className="error">{error}</div>}
      <div className="form-actions">
        <button className="btn primary" type="submit" disabled={loading}>{loading ? 'Creating...' : 'Create'}</button>
      </div>
    </form>
  );
}
