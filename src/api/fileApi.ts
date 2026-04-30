const BASE_URL = '/v1/files';

export interface InitUploadPayload {
  filename: string;
  totalChunks: number;
  fileHash?: string;
}

export interface InitUploadResponse {
  fileId: string;
  message: string;
  totalChunks: number;
}

export interface UploadChunkPayload {
  chunkIndex: number;
  data: string; // Base64
}

export interface UploadChunkResponse {
  message: string;
  receivedChunks: number;
  totalChunks: number;
}

export interface CompleteUploadResponse {
  message: string;
  fileId: string;
  totalBytes: number;
}

export interface FileSummaryResponse {
  summary: string;
}

export interface AiClassifiedError {
  id: string | null;
  error: string;
  amount: number;
  customer_id: string;
  category: string;
  severity: string;
}

export type TriggerClassificationResponse = AiClassifiedError[];

export interface ErrorItem {
  id: string;
  rowNumber: number;
  message: string;
  rawData?: any;
  isAiClassified?: boolean;
  aiClassification?: string;
  severity?: string;
}

export interface GetFileErrorsResponse {
  errors: ErrorItem[];
}

export interface FileListItem {
  id: string;
  filename: string;
  status: string;
  processedRecords: number;
  totalRecords: number;
  createdAt: string;
}

export interface ListFilesResponse {
  files: FileListItem[];
}

export class ApiError extends Error {
  public readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const body = await res.text();
    let errorMessage = `HTTP ${res.status}: ${body}`;
    try {
      const parsedBody = JSON.parse(body);
      if (parsedBody && parsedBody.message) {
        errorMessage = Array.isArray(parsedBody.message)
          ? parsedBody.message.join(', ')
          : parsedBody.message;
      }
    } catch {
    }
    throw new ApiError(res.status, errorMessage);
  }
  return res.json() as Promise<T>;
}

export function initUpload(payload: InitUploadPayload): Promise<InitUploadResponse> {
  return request<InitUploadResponse>(`${BASE_URL}/upload/init`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function uploadChunk(fileId: string, payload: UploadChunkPayload): Promise<UploadChunkResponse> {
  return request<UploadChunkResponse>(`${BASE_URL}/upload/${fileId}/chunk`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function completeUpload(fileId: string): Promise<CompleteUploadResponse> {
  return request<CompleteUploadResponse>(`${BASE_URL}/upload/${fileId}/complete`, {
    method: 'POST',
  });
}

export function getSummary(fileId: string): Promise<FileSummaryResponse> {
  return request<FileSummaryResponse>(`${BASE_URL}/${fileId}/summary`);
}

export function classifyErrors(fileId: string): Promise<TriggerClassificationResponse> {
  return request<TriggerClassificationResponse>(`${BASE_URL}/${fileId}/classify-errors`, {
    method: 'POST',
  });
}

export function getFileErrors(fileId: string): Promise<GetFileErrorsResponse> {
  return request<GetFileErrorsResponse>(`${BASE_URL}/${fileId}/errors`);
}

export function listFiles(): Promise<ListFilesResponse> {
  return request<ListFilesResponse>(BASE_URL);
}

// --- Chunking utility ---

// CHUNK_SIZE debe ser un múltiplo de 3 para que los chunks en Base64 se puedan concatenar directamente en el backend
// sin que se generen caracteres de padding (=) en el medio de la cadena, lo cual corrompería el archivo.
const CHUNK_SIZE = Math.floor((512 * 1024) / 3) * 3; // ~512 KB y múltiplo de 3

export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function splitFileIntoChunks(file: File): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const buffer = reader.result as ArrayBuffer;
      const chunks: string[] = [];
      let offset = 0;
      while (offset < buffer.byteLength) {
        const slice = buffer.slice(offset, offset + CHUNK_SIZE);
        chunks.push(arrayBufferToBase64(slice));
        offset += CHUNK_SIZE;
      }
      resolve(chunks);
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(file);
  });
}

export async function calculateFileHash(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}
