import { useState, useCallback, useRef } from 'react';
import {
  initUpload,
  uploadChunk,
  completeUpload,
  getSummary,
  splitFileIntoChunks,
  calculateFileHash,
} from '../api/fileApi';

export type AppStep = 'upload' | 'uploading' | 'processing' | 'summary';
export type UploadPhase = 'splitting' | 'uploading' | 'completing' | 'done';
export type ProcessingStatus = 'polling' | 'ready' | 'error';

export interface UseFileProcessingReturn {
  // State
  step: AppStep;
  fileId: string;
  fileName: string;
  uploadPhase: UploadPhase;
  currentChunk: number;
  totalChunks: number;
  processingStatus: ProcessingStatus;
  processedRecords: number;
  totalRecordsWorker: number;
  summaryText: string;
  error: string;

  // Actions
  handleFileSelected: (file: File) => void;
  loadExistingFile: (fId: string, status: string, name: string) => void;
  handleReset: () => void;
  clearError: () => void;
}

export function useFileProcessing(): UseFileProcessingReturn {
  const [step, setStep] = useState<AppStep>('upload');
  const [fileId, setFileId] = useState('');
  const [fileName, setFileName] = useState('');
  const [uploadPhase, setUploadPhase] = useState<UploadPhase>('splitting');
  const [currentChunk, setCurrentChunk] = useState(0);
  const [totalChunks, setTotalChunks] = useState(0);
  const [processingStatus, setProcessingStatus] = useState<ProcessingStatus>('polling');
  const [processedRecords, setProcessedRecords] = useState(0);
  const [totalRecordsWorker, setTotalRecordsWorker] = useState(0);
  const [summaryText, setSummaryText] = useState('');
  const [error, setError] = useState('');

  const eventSourceRef = useRef<EventSource | null>(null);

  const startListeningToProgress = (fId: string) => {
    setProcessingStatus('polling');
    setProcessedRecords(0);
    setTotalRecordsWorker(0);

    const es = new EventSource(`/v1/files/${fId}/progress`);
    eventSourceRef.current = es;

    es.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.processedRecords !== undefined) setProcessedRecords(data.processedRecords);
        if (data.totalRecords !== undefined) setTotalRecordsWorker(data.totalRecords);

        if (data.status === 'COMPLETED' && data.summary) {
          setSummaryText(data.summary);
          setProcessingStatus('ready');
          setStep('summary');
          es.close();
        }
      } catch (err) {
        console.error('Error parsing SSE', err);
      }
    };

    es.onerror = () => {
      console.error('SSE Error', event);
      setProcessingStatus('error');
      setError('Error en la conexión con el servidor (SSE).');
      es.close();
    };
  };

  const handleFileSelected = useCallback(async (file: File) => {
    setStep('uploading');
    setFileName(file.name);
    setUploadPhase('splitting');
    setCurrentChunk(0);
    setError('');

    try {
      const chunks = await splitFileIntoChunks(file);
      setTotalChunks(chunks.length);

      const fileHash = await calculateFileHash(file);

      const initRes = await initUpload({
        filename: file.name,
        totalChunks: chunks.length,
        fileHash,
      });
      setFileId(initRes.fileId);

      setUploadPhase('uploading');
      for (let i = 0; i < chunks.length; i++) {
        await uploadChunk(initRes.fileId, {
          chunkIndex: i,
          data: chunks[i],
        });
        setCurrentChunk(i + 1);
      }

      setUploadPhase('completing');
      await completeUpload(initRes.fileId);
      setUploadPhase('done');

      setTimeout(() => {
        setStep('processing');
        startListeningToProgress(initRes.fileId);
      }, 800);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
      setStep('upload');
    }
  }, []);

  const loadExistingFile = useCallback(async (fId: string, status: string, name: string) => {
    if (eventSourceRef.current) eventSourceRef.current.close();
    setFileId(fId);
    setFileName(name);
    setUploadPhase('done');
    setCurrentChunk(0);
    setTotalChunks(0);
    setError('');

    if (status === 'COMPLETED') {
      try {
        setProcessingStatus('polling');
        setStep('processing');
        const res = await getSummary(fId);
        setSummaryText(res.summary);
        setProcessingStatus('ready');
        setStep('summary');
      } catch (err) {
        setError('Error al cargar el resumen del archivo.');
        setStep('upload');
      }
    } else {
      setStep('processing');
      startListeningToProgress(fId);
    }
  }, []);

  const handleReset = useCallback(() => {
    if (eventSourceRef.current) eventSourceRef.current.close();
    setStep('upload');
    setFileId('');
    setFileName('');
    setUploadPhase('splitting');
    setCurrentChunk(0);
    setTotalChunks(0);
    setProcessingStatus('polling');
    setProcessedRecords(0);
    setTotalRecordsWorker(0);
    setSummaryText('');
    setError('');
  }, []);

  const clearError = useCallback(() => setError(''), []);

  return {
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
  };
}
