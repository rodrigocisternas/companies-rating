import React, { useEffect, useState } from 'react';
import { listCompanies } from './api';
import CompanyForm from './components/CompanyForm';
import CompanyDetails from './components/CompanyDetails';
import StarRating from './components/StarRating';
import Home from './components/Home';
import Dashboard from './components/Dashboard';
import './App.css';

function App() {
  const [companies, setCompanies] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('home'); // default to home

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

  useEffect(() => {
    load();
  }, []);

  const onCreated = (company) => {
    // refresh list
    load();
    setSelected(company.id);
    setActiveTab('details');
  };

  const onSelectFromHome = (id) => {
    setSelected(id);
    setActiveTab('details');
  };

  const onSelectFromDashboard = (id) => {
    setSelected(id);
    setActiveTab('details');
  };

  return (
    <div className="App">
      <header>
        <div className="top-bar">
          <h1>Companies Rating</h1>
          <nav className="top-nav">
            <button className={activeTab==='home' ? 'active' : ''} onClick={() => { setActiveTab('home'); setSelected(null); }}>Home</button>
            <button className={activeTab==='list' ? 'active' : ''} onClick={() => { setActiveTab('list'); setSelected(null); }}>Companies</button>
            <button className={activeTab==='dashboard' ? 'active' : ''} onClick={() => { setActiveTab('dashboard'); setSelected(null); }}>Dashboard</button>
            <button className={activeTab==='create' ? 'active' : ''} onClick={() => { setActiveTab('create'); setSelected(null); }}>Create Company</button>
          </nav>
        </div>
      </header>
      <main>
        <section className="left">
          <h2>Companies</h2>
          {loading && <div>Loading...</div>}
          {error && <div className="error">{error}</div>}
          <ul className="company-list">
            {companies.map(c => (
              <li key={c.id}
                  className={`company-item ${selected === c.id ? 'selected' : ''}`}
                  onClick={() => { setSelected(c.id); setActiveTab('details'); }}>
                <div className="company-left">
                  <div className="company-name">{c.name}</div>
                  <div className="company-desc">{c.description}</div>
                </div>
                <div className="company-right">
                  <StarRating value={c.averageRating || 0} readOnly={true} size={18} />
                  <div className="company-rating">{(c.averageRating || 0).toFixed(2)} ({c.ratingCount})</div>
                </div>
              </li>
            ))}
          </ul>
        </section>
        <section className="right">
          {activeTab === 'home' ? (
            <Home onSelectCompany={onSelectFromHome} />
          ) : activeTab === 'dashboard' ? (
            <Dashboard onSelectCompany={onSelectFromDashboard} />
          ) : activeTab === 'details' && selected ? (
            <CompanyDetails id={selected} onBack={() => { setSelected(null); setActiveTab('list'); }} onUpdated={load} />
          ) : activeTab === 'create' ? (
            <div>
              <h2>Create Company</h2>
              <CompanyForm onCreated={onCreated} />
            </div>
          ) : (
            <div className="hint">Select a company from the left to see details and ratings, or create a new company.</div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
