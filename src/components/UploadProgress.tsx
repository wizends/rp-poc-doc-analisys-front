interface UploadProgressProps {
  currentChunk: number;
  totalChunks: number;
  phase: 'splitting' | 'uploading' | 'completing' | 'done';
  fileName: string;
}

export default function UploadProgress({ currentChunk, totalChunks, phase, fileName }: UploadProgressProps) {
  const percentage = totalChunks > 0 ? Math.round((currentChunk / totalChunks) * 100) : 0;

  const getPhaseLabel = () => {
    switch (phase) {
      case 'splitting': return 'Dividiendo archivo en chunks...';
      case 'uploading': return `Subiendo chunk ${currentChunk} de ${totalChunks}`;
      case 'completing': return 'Ensamblando archivo en el servidor...';
      case 'done': return 'Carga completada';
    }
  };

  const getPhaseIcon = () => {
    if (phase === 'done') {
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      );
    }
    return <div className="spinner" />;
  };

  return (
    <div className="progress-card glass-card">
      <div className="card-header">
        <div className={`step-badge ${phase === 'done' ? 'step-badge--done' : 'step-badge--active'}`}>2</div>
        <div>
          <h2 className="card-title">Progreso de Carga</h2>
          <p className="card-subtitle">{fileName}</p>
        </div>
      </div>

      <div className="progress-body">
        <div className="progress-status">
          <span className="progress-phase">
            {getPhaseIcon()}
            {getPhaseLabel()}
          </span>
          <span className="progress-percent">{phase === 'splitting' ? '...' : `${percentage}%`}</span>
        </div>

        <div className="progress-bar-track">
          <div
            className={`progress-bar-fill ${phase === 'done' ? 'progress-bar-fill--done' : ''}`}
            style={{ width: phase === 'splitting' ? '0%' : `${percentage}%` }}
          />
        </div>

        <div className="progress-stats">
          <div className="stat">
            <span className="stat-label">Chunks</span>
            <span className="stat-value">{currentChunk}/{totalChunks}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Estado</span>
            <span className={`stat-value stat-value--${phase}`}>
              {phase === 'done' ? 'Completado' : 'En progreso'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
