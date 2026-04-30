import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { getFileErrors, type ErrorItem } from '../api/fileApi';

interface ErrorsModalProps {
  fileId: string;
  onClose: () => void;
}

export default function ErrorsModal({ fileId, onClose }: ErrorsModalProps) {
  const [errors, setErrors] = useState<ErrorItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');

  useEffect(() => {
    const fetchErrors = async () => {
      try {
        const res = await getFileErrors(fileId);
        setErrors(res.errors);
      } catch (err) {
        setFetchError(err instanceof Error ? err.message : 'Error al cargar los errores');
      } finally {
        setLoading(false);
      }
    };
    fetchErrors();
  }, [fileId]);

  return createPortal(
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2 className="modal-title">Detalle de Errores de Validación</h2>
          <button onClick={onClose} className="btn-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <div className="modal-body">
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', padding: '3rem 1rem' }}>
              <div className="pulse-ring"><div className="pulse-ring-inner"></div></div>
              <p style={{ color: 'var(--color-text-muted)' }}>Cargando errores del servidor...</p>
            </div>
          ) : fetchError ? (
            <div className="classification-error" style={{ padding: '2rem' }}>
              <p className="error-title">Error al consultar</p>
              <p className="error-message">{fetchError}</p>
            </div>
          ) : errors.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
              <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="var(--color-success)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '1.25rem' }}>
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
              <p style={{ color: 'var(--color-text)', fontSize: '1.2rem', fontWeight: 600 }}>¡No se encontraron errores!</p>
              <p style={{ color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>Todas las filas pasaron la validación con éxito.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table-errors">
                <thead>
                  <tr>
                    <th style={{ width: '80px' }}>Fila</th>
                    <th>Mensaje</th>
                    <th>Datos Rechazados</th>
                  </tr>
                </thead>
                <tbody>
                  {errors.map((error) => (
                    <tr key={error.id}>
                      <td><span className="error-row-number">{error.rowNumber}</span></td>
                      <td className="error-msg-text">
                        <div>{error.message}</div>
                        {error.isAiClassified && (
                          <div className="ai-badge" title={`Analizado con IA: ${error.aiClassification || 'General'}`}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                            </svg>
                            IA Analizado
                            {error.severity && (
                              <span className={`severity-badge severity-${error.severity}`}>
                                {error.severity}
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                      <td>
                        {error.rawData && typeof error.rawData === 'object' ? (
                          <pre className="error-raw-data">
                            {JSON.stringify(error.rawData, null, 2)}
                          </pre>
                        ) : error.rawData ? String(error.rawData) : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
