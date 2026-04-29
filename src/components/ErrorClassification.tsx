import { useErrorClassification } from '../hooks/useErrorClassification';

interface ErrorClassificationProps {
  fileId: string;
}

export default function ErrorClassification({ fileId }: ErrorClassificationProps) {
  const { status, result, errorMsg, handleClassify } = useErrorClassification(fileId);

  return (
    <div className="classification-card glass-card">
      <div className="card-header">
        <div className={`step-badge ${status === 'done' ? 'step-badge--done' : ''}`}>5</div>
        <div>
          <h2 className="card-title">Clasificación de Errores</h2>
          <p className="card-subtitle">Análisis inteligente de errores con IA</p>
        </div>
      </div>

      <div className="classification-body">
        {status === 'idle' && (
          <button className="btn-primary btn-ai" onClick={handleClassify} id="classify-btn">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
            Clasificar Errores con IA
          </button>
        )}

        {status === 'loading' && (
          <div className="classification-loading">
            <div className="ai-spinner">
              <div className="ai-spinner-ring" />
              <svg className="ai-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
            </div>
            <p>Analizando errores con inteligencia artificial...</p>
          </div>
        )}

        {status === 'done' && (
          <div className="classification-result">
            <div className="result-badge">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              Clasificación completada
            </div>
            <p className="result-text">{result}</p>
          </div>
        )}

        {status === 'error' && (
          <div className="classification-error">
            <p className="error-title">Error en la clasificación</p>
            <p className="error-message">{errorMsg}</p>
            <button className="btn-secondary" onClick={handleClassify}>
              Reintentar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
