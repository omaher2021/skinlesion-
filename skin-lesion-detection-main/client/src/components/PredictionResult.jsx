import React from 'react';

const Icons = {
    CheckBadge: () => (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z" />
            <path d="m9 12 2 2 4-4" />
        </svg>
    )
};

const PredictionResult = ({ result }) => {
    const { diagnosis, confidence, probabilities } = result;

    // Sort probabilities from highest to lowest
    const sortedProbs = Object.entries(probabilities).sort(([, a], [, b]) => b - a);

    const confidencePercent = (confidence * 100).toFixed(1);
    const isHighConfidence = confidence > 0.8;

    return (
        <div className="result-card card">
            {/* Header with Diagnosis */}
            <div className="result-header">
                <div className="result-icon">
                    <Icons.CheckBadge />
                </div>
                <div className="result-header-content">
                    <div className="result-label">Predicted Condition</div>
                    <div className="result-diagnosis">{diagnosis}</div>
                </div>
            </div>

            <div className="result-body">
                {/* Confidence Section */}
                <div className="result-section">
                    <h4 className="result-section-title">Confidence Level</h4>
                    <div className="confidence-wrapper">
                        <div className={`confidence-badge ${!isHighConfidence ? 'warning' : ''}`}>
                            {confidencePercent}%
                        </div>
                        <span className="confidence-text">
                            {isHighConfidence
                                ? 'High confidence prediction'
                                : 'Moderate confidence — consider clinical review'
                            }
                        </span>
                    </div>
                </div>

                {/* Probabilities Section */}
                <div className="result-section">
                    <h4 className="result-section-title">All Probabilities</h4>
                    <div className="prob-list">
                        {sortedProbs.map(([cls, prob], index) => (
                            <div key={cls} className="prob-item">
                                <span className="prob-rank">{index + 1}</span>
                                <span className="prob-name">{cls}</span>
                                <span className="prob-value">{(prob * 100).toFixed(1)}%</span>
                                <div className="prob-bar-wrapper">
                                    <div
                                        className="prob-bar"
                                        style={{ width: `${prob * 100}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Disclaimer */}
                <div style={{
                    marginTop: '24px',
                    padding: '16px',
                    background: 'var(--color-background-secondary)',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '13px',
                    color: 'var(--color-text-secondary)',
                    lineHeight: '1.6'
                }}>
                    <strong style={{ color: 'var(--color-text-primary)' }}>Important:</strong> This AI analysis is for informational purposes only and should not replace professional medical diagnosis. Please consult a dermatologist for clinical evaluation.
                </div>
            </div>
        </div>
    );
};

export default PredictionResult;
