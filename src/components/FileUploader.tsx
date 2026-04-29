import { useFileDrop, formatFileSize } from '../hooks/useFileDrop';

interface FileUploaderProps {
  onFileSelected: (file: File) => void;
  disabled?: boolean;
}

export default function FileUploader({ onFileSelected, disabled }: FileUploaderProps) {
  const {
    isDragging,
    selectedFile,
    inputRef,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleFileChange,
    clearSelection,
  } = useFileDrop(disabled);

  const handleUpload = () => {
    if (selectedFile) onFileSelected(selectedFile);
  };

  return (
    <div className="uploader-card glass-card">
      <div className="card-header">
        <div className="step-badge">1</div>
        <div>
          <h2 className="card-title">Cargar Archivo</h2>
          <p className="card-subtitle">Selecciona o arrastra un archivo Excel para procesar</p>
        </div>
      </div>

      <div
        className={`drop-zone ${isDragging ? 'drop-zone--active' : ''} ${disabled ? 'drop-zone--disabled' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !disabled && inputRef.current?.click()}
        role="button"
        tabIndex={0}
        id="file-drop-zone"
      >
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls"
          onChange={handleFileChange}
          hidden
          id="file-input"
        />

        {selectedFile ? (
          <div className="drop-zone-selected">
            <div className="file-icon">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
            </div>
            <div className="file-details">
              <span className="file-name">{selectedFile.name}</span>
              <span className="file-size">{formatFileSize(selectedFile.size)}</span>
            </div>
            <button
              className="btn-change"
              onClick={(e) => {
                e.stopPropagation();
                clearSelection();
              }}
            >
              Cambiar
            </button>
          </div>
        ) : (
          <div className="drop-zone-empty">
            <div className="upload-icon-wrapper">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </div>
            <p className="drop-text">Arrastra tu archivo aquí o <span className="drop-link">explora</span></p>
            <p className="drop-hint">Formatos soportados: .xlsx, .xls</p>
          </div>
        )}
      </div>

      {selectedFile && !disabled && (
        <button className="btn-primary" onClick={handleUpload} id="upload-btn">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          Iniciar Carga
        </button>
      )}
    </div>
  );
}
