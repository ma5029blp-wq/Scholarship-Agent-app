export type McpToolId =
  | 'gmail'
  | 'drive'
  | 'tavily'
  | 'calculator'
  | 'sheets'
  | 'calendar'
  | 'code';

export type ConnectionStatus = 'connected' | 'publishing' | 'error';

export type ToolExecutionStatus = 'success' | 'auth_error' | 'pending' | 'error';

export interface McpToolDefinition {
  id: McpToolId;
  name: string;
  shortName: string;
  operationTag: string;
  nodeType: string;
  endpoint?: string;
  description: string;
  samplePrompts: string[];
  accentColor: 'emerald' | 'sky' | 'amber' | 'violet' | 'slate' | 'rose' | 'teal';
}

export interface FileAttachment {
  id: string;
  name: string;
  size: number;
  type: string;
  preparedFor: 'google_drive_upload';
  previewText?: string;
}

export interface ToolExecutionStep {
  id: string;
  toolId: McpToolId;
  toolName: string;
  operationTag: string;
  status: ToolExecutionStatus;
  latencyMs: number;
  timestamp: string;
  args: Record<string, unknown>;
  response?: Record<string, unknown> | unknown[];
  errorMessage?: string;
  httpStatus?: number;
}

export interface RequestResponsePayload {
  request: Record<string, unknown>;
  response: Record<string, unknown>;
  mode: 'demo' | 'live';
  latencyMs: number;
  status: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  attachments?: FileAttachment[];
  toolSteps?: ToolExecutionStep[];
  payload?: RequestResponsePayload;
  isStreaming?: boolean;
  errorBanner?: {
    title: string;
    message: string;
    code?: string;
    toolId?: McpToolId;
  };
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface ExecutionLogEntry {
  id: string;
  sessionId: string;
  messageId: string;
  toolId: McpToolId;
  toolName: string;
  operationTag: string;
  status: ToolExecutionStatus;
  latencyMs: number;
  timestamp: string;
  args: Record<string, unknown>;
  response?: Record<string, unknown> | unknown[];
  errorMessage?: string;
  httpStatus?: number;
  fullPayload?: RequestResponsePayload;
}

export interface StudioSettings {
  mode: 'demo' | 'live';
  webhookUrl: string;
  mcpEndpointUrl: string;
  authHeaderKey: string;
  authHeaderValue: string;
  timezone: string;
  simulateTavilyAuthError: boolean;
  demoStatus: ConnectionStatus;
  useServerProxy: boolean;
}

export interface QuickActionCard {
  id: string;
  title: string;
  subtitle: string;
  toolId: McpToolId;
  operationTag: string;
  prompt: string;
}
