interface ProcessingStatusProps {
  status: 'polling' | 'ready' | 'error';
  errorMessage?: string;
  processedRecords?: number;
  totalRecords?: number;
}

export default function ProcessingStatus({ status, errorMessage, processedRecords = 0, totalRecords = 0 }: ProcessingStatusProps) {
  const percentage = totalRecords > 0 ? Math.round((processedRecords / totalRecords) * 100) : 0;
  return (
    <div className="processing-card glass-card">
      <div className="card-header">
        <div className={`step-badge ${status === 'ready' ? 'step-badge--done' : 'step-badge--active'}`}>3</div>
        <div>
          <h2 className="card-title">Procesamiento</h2>
          <p className="card-subtitle">El servidor está analizando tu archivo</p>
        </div>
      </div>

      <div className="processing-body">
        {status === 'polling' && (
          <div className="processing-animation">
            <div className="pulse-ring">
              <div className="pulse-ring-inner" />
            </div>
            <p className="processing-text">Procesando archivo...</p>
            {totalRecords > 0 ? (
              <div className="worker-progress-container" style={{ width: '100%', marginTop: '1rem' }}>
                <div className="progress-bar-bg" style={{ width: '100%', height: '8px', backgroundColor: 'var(--color-bg-secondary)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div className="progress-bar-fill" style={{ width: `${percentage}%`, height: '100%', backgroundColor: 'var(--color-accent)', transition: 'width 0.3s ease' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>
                  <span>{percentage}% Completado</span>
                  <span>{processedRecords} / {totalRecords} registros</span>
                </div>
              </div>
            ) : (
              <p className="processing-hint">Iniciando procesamiento...</p>
            )}
          </div>
        )}

        {status === 'error' && (
          <div className="processing-error">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
            <p className="error-title">Error al obtener resumen</p>
            <p className="error-message">{errorMessage}</p>
          </div>
        )}

        {status === 'ready' && (
          <div className="processing-done">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            <p>Procesamiento completado</p>
          </div>
        )}
      </div>
    </div>
  );
}
