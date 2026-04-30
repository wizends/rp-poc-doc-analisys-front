import Header from './components/Header';
import FileUploader from './components/FileUploader';
import UploadProgress from './components/UploadProgress';
import ProcessingStatus from './components/ProcessingStatus';
import SummaryPanel from './components/SummaryPanel';
import ErrorClassification from './components/ErrorClassification';
import FileList from './components/FileList';
import { useFileProcessing } from './hooks/useFileProcessing';
import './App.css';

function App() {
  const {
    step,
    fileId,
    fileName,
    uploadPhase,
    currentChunk,
    totalChunks,
    processingStatus,
    processedRecords,
    totalRecordsWorker,
    summaryText,
    error,
    handleFileSelected,
    loadExistingFile,
    handleReset,
    clearError,
  } = useFileProcessing();

  return (
    <div className="app-container">
      <Header />

      <main className="main-content">
        <div className="content-wrapper">
          {/* Error toast */}
          {error && step === 'upload' && (
            <div className="error-toast" id="error-toast">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
              {error}
              <button className="toast-close" onClick={clearError}>×</button>
            </div>
          )}

          {/* Step 1: File Upload */}
          <FileUploader
            onFileSelected={handleFileSelected}
            disabled={step !== 'upload'}
          />

          {step === 'upload' && (
            <FileList onFileSelect={loadExistingFile} />
          )}

          {/* Step 2: Upload Progress */}
          {(step === 'uploading' || step === 'processing') && (
            <UploadProgress
              currentChunk={currentChunk}
              totalChunks={totalChunks}
              phase={step === 'uploading' ? uploadPhase : 'done'}
              fileName={fileName}
            />
          )}

          {/* Step 3: Processing Status */}
          {step === 'processing' && (
            <ProcessingStatus
              status={processingStatus}
              processedRecords={processedRecords}
              totalRecords={totalRecordsWorker}
              errorMessage={error}
            />
          )}

          {/* Step 4: Summary */}
          {step === 'summary' && summaryText && (
            <SummaryPanel summary={summaryText} fileId={fileId} />
          )}

          {/* Step 5: Error Classification */}
          {step === 'summary' && (
            <ErrorClassification fileId={fileId} />
          )}

          {/* Reset Button */}
          {step === 'summary' && (
            <button className="btn-secondary btn-reset" onClick={handleReset} id="reset-btn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="1 4 1 10 7 10" />
                <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
              </svg>
              Procesar Otro Archivo
            </button>
          )}
        </div>
      </main>

      <footer className="app-footer">
        <p>Document Analysis POC — ProntoPaga © {new Date().getFullYear()}</p>
      </footer>
    </div>
  );
}

export default App;
