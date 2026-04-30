import { useState } from 'react';
import { useErrorClassification } from '../hooks/useErrorClassification';
import ErrorsModal from './ErrorsModal';

interface ErrorClassificationProps {
  fileId: string;
}

export default function ErrorClassification({ fileId }: ErrorClassificationProps) {
  const { status, result, errorMsg, handleClassify } = useErrorClassification(fileId);
  const [showModal, setShowModal] = useState(false);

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
            
            <div className="table-responsive" style={{ marginTop: '1rem' }}>
              <table className="table-errors" style={{ fontSize: '0.8rem' }}>
                <thead>
                  <tr>
                    <th>Error Detectado</th>
                    <th>ID Cliente</th>
                    <th>Categoría</th>
                    <th>Severidad</th>
                  </tr>
                </thead>
                <tbody>
                  {result.map((item, index) => (
                    <tr key={index}>
                      <td style={{ color: 'var(--color-text)' }}>{item.error}</td>
                      <td>{item.customer_id}</td>
                      <td>
                        <span style={{ fontSize: '0.7rem', padding: '2px 6px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }}>
                          {item.category}
                        </span>
                      </td>
                      <td>
                        <span className={`severity-badge severity-${item.severity}`}>
                          {item.severity}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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

        {/* Separador y botón para ver errores individuales */}
        <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--color-border)', display: 'flex', justifyContent: 'center' }}>
          <button className="btn-secondary" onClick={() => setShowModal(true)}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px' }}>
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
              <line x1="12" y1="18" x2="12" y2="12"></line>
              <line x1="9" y1="15" x2="15" y2="15"></line>
            </svg>
            Ver Detalle de Errores
          </button>
        </div>
      </div>

      {showModal && <ErrorsModal fileId={fileId} onClose={() => setShowModal(false)} />}
    </div>
  );
}
