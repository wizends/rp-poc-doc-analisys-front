import { useEffect, useState } from 'react';
import { listFiles, type FileListItem } from '../api/fileApi';
import ErrorsModal from './ErrorsModal';

interface FileListProps {
  onFileSelect: (fileId: string, status: string, filename: string) => void;
}

export default function FileList({ onFileSelect }: FileListProps) {
  const [files, setFiles] = useState<FileListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedErrorFileId, setSelectedErrorFileId] = useState<string | null>(null);

  const fetchFiles = async () => {
    try {
      setLoading(true);
      const res = await listFiles();
      setFiles(res.files);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar los archivos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  return (
    <div className="file-list-card glass-card" style={{ marginTop: '2rem' }}>
      <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 className="card-title">Archivos Subidos</h2>
          <p className="card-subtitle">Historial de archivos procesados</p>
        </div>
        <button className="btn-secondary" onClick={fetchFiles} title="Actualizar lista" style={{ padding: '0.5rem' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="23 4 23 10 17 10" />
            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
          </svg>
        </button>
      </div>

      <div className="file-list-body" style={{ padding: '1rem' }}>
        {loading ? (
          <p style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>Cargando archivos...</p>
        ) : error ? (
          <p style={{ textAlign: 'center', color: 'var(--color-danger)' }}>{error}</p>
        ) : files.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>No hay archivos subidos aún.</p>
        ) : (
          <div className="table-responsive" style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}>
                  <th style={{ padding: '0.75rem', fontWeight: 500 }}>Archivo</th>
                  <th style={{ padding: '0.75rem', fontWeight: 500 }}>Fecha</th>
                  <th style={{ padding: '0.75rem', fontWeight: 500 }}>Estado</th>
                  <th style={{ padding: '0.75rem', fontWeight: 500 }}>Progreso</th>
                  <th style={{ padding: '0.75rem', fontWeight: 500 }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {files.map((file) => (
                  <tr key={file.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '0.75rem', fontWeight: 500 }}>{file.filename}</td>
                    <td style={{ padding: '0.75rem', color: 'var(--color-text-muted)' }}>
                      {new Date(file.createdAt).toLocaleString()}
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <span style={{
                        padding: '0.25rem 0.5rem',
                        borderRadius: '1rem',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        backgroundColor: file.status === 'COMPLETED' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(59, 130, 246, 0.1)',
                        color: file.status === 'COMPLETED' ? 'var(--color-success)' : 'var(--color-accent)',
                      }}>
                        {file.status}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem', color: 'var(--color-text-muted)' }}>
                      {file.totalRecords > 0 ? `${Math.round((file.processedRecords / file.totalRecords) * 100)}%` : '-'}
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          className="btn-secondary"
                          style={{ padding: '0.25rem 0.75rem', fontSize: '0.85rem', width: 'auto' }}
                          onClick={() => onFileSelect(file.id, file.status, file.filename)}
                        >
                          Ver Status
                        </button>
                        <button
                          className="btn-secondary"
                          style={{ padding: '0.25rem 0.75rem', fontSize: '0.85rem', width: 'auto' }}
                          onClick={() => setSelectedErrorFileId(file.id)}
                        >
                          Ver Errores
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedErrorFileId && (
        <ErrorsModal fileId={selectedErrorFileId} onClose={() => setSelectedErrorFileId(null)} />
      )}
    </div>
  );
}
