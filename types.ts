export enum AppState {
  IDLE = 'IDLE',
  UPLOADING = 'UPLOADING',
  PROCESSING = 'PROCESSING',
  VIEWING = 'VIEWING',
  ERROR = 'ERROR'
}

export interface PDFFile {
  name: string;
  size: number;
  url: string;
  pageCount: number;
}

export interface ProcessingStep {
  id: number;
  label: string;
  status: 'pending' | 'active' | 'completed';
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
