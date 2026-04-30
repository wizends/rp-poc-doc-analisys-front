interface SummaryPanelProps {
  summary: string;
  fileId: string;
}

export default function SummaryPanel({ summary, fileId }: SummaryPanelProps) {
  return (
    <div className="summary-card glass-card">
      <div className="card-header">
        <div className="step-badge step-badge--done">4</div>
        <div>
          <h2 className="card-title">Resumen del Análisis</h2>
          <p className="card-subtitle">ID: {fileId}</p>
        </div>
      </div>

      <div className="summary-body">
        <div className="summary-content">
          <div className="summary-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
          </div>
          <pre className="summary-text" style={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace', margin: 0 }}>
            {summary}
          </pre>
        </div>
      </div>
    </div>
  );
}
