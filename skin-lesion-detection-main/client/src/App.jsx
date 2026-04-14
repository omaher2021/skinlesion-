import React, { useState } from 'react';
import './App.css';
import PatientDataForm from './components/PatientDataForm';
import PredictionResult from './components/PredictionResult';

function App() {
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handlePrediction = async (formData) => {
    setLoading(true);
    setError(null);
    setPrediction(null);

    try {
      const response = await fetch('http://localhost:8000/predict', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Error: ${response.statusText}`);
      }

      const data = await response.json();
      setPrediction(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      {/* Hero Section */}
      <header className="hero">
        <div className="hero-content">
          <div className="hero-badge">
            <span className="hero-badge-dot"></span>
            AI-Powered Analysis
          </div>
          <h1 className="hero-title">
            Skin Lesion <span className="hero-title-gradient">Detection</span>
          </h1>
          <p className="hero-subtitle">
            Advanced machine learning technology for accurate skin lesion analysis.
            Upload an image and get instant, comprehensive results.
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-container">
        <div className="card">
          <PatientDataForm onSubmit={handlePrediction} loading={loading} />
        </div>

        {/* Error Alert */}
        {error && (
          <div className="alert alert-error">
            <svg className="alert-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <div className="alert-content">
              <div className="alert-title">Analysis Failed</div>
              <div className="alert-message">{error}</div>
            </div>
          </div>
        )}

        {/* Results */}
        {prediction && <PredictionResult result={prediction} />}
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <p>Powered by advanced AI technology. For informational purposes only.</p>
        <p style={{ marginTop: '8px' }}>
          Always consult a healthcare professional for medical advice.
        </p>
      </footer>
    </div>
  );
}

export default App;
