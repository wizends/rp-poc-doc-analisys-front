import { useState, useCallback } from 'react';
import { classifyErrors, type AiClassifiedError } from '../api/fileApi';

export type ClassificationStatus = 'idle' | 'loading' | 'done' | 'error';

export interface UseErrorClassificationReturn {
  status: ClassificationStatus;
  result: AiClassifiedError[];
  errorMsg: string;
  handleClassify: () => void;
}

export function useErrorClassification(fileId: string): UseErrorClassificationReturn {
  const [status, setStatus] = useState<ClassificationStatus>('idle');
  const [result, setResult] = useState<AiClassifiedError[]>([]);
  const [errorMsg, setErrorMsg] = useState('');

  const handleClassify = useCallback(async () => {
    setStatus('loading');
    try {
      const res = await classifyErrors(fileId);
      setResult(res);
      setStatus('done');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error desconocido');
      setStatus('error');
    }
  }, [fileId]);

  return { status, result, errorMsg, handleClassify };
}
