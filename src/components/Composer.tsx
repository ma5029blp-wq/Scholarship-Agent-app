import { useEffect, useRef, useState } from 'react';
import {
  FileText,
  Mic,
  MicOff,
  Paperclip,
  Send,
  Square,
  X,
} from 'lucide-react';
import type { FileAttachment } from '../types/mcp';
import { formatBytes } from '../utils/export';

interface ComposerProps {
  value: string;
  onChange: (value: string) => void;
  attachments: FileAttachment[];
  onAddAttachments: (files: FileAttachment[]) => void;
  onRemoveAttachment: (id: string) => void;
  onSend: () => void;
  onStop: () => void;
  isGenerating: boolean;
  enabledToolsCount: number;
  totalToolsCount: number;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function Composer({
  value,
  onChange,
  attachments,
  onAddAttachments,
  onRemoveAttachment,
  onSend,
  onStop,
  isGenerating,
  enabledToolsCount,
  totalToolsCount,
  inputRef,
}: ComposerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const [listening, setListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);

  // Auto-resize textarea
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [value, inputRef]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files;
    if (!list || list.length === 0) return;

    const prepared: FileAttachment[] = Array.from(list).map((file) => ({
      id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: file.name,
      size: file.size,
      type: file.type || 'application/octet-stream',
      preparedFor: 'google_drive_upload',
    }));
    onAddAttachments(prepared);
    e.target.value = '';
  };

  const toggleVoice = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceNote('Voice dictation is not supported in this browser.');
      setTimeout(() => setVoiceNote(null), 3000);
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';
      rec.onresult = (event) => {
        const lastIdx = event.results.length - 1;
        const transcript = event.results[lastIdx]?.[0]?.transcript;
        if (transcript) {
          onChange(value ? `${value.trim()} ${transcript}` : transcript);
        }
      };
      rec.onerror = () => {
        setListening(false);
        setVoiceNote('Microphone access was blocked or unavailable.');
        setTimeout(() => setVoiceNote(null), 3000);
      };
      rec.onend = () => setListening(false);
      recognitionRef.current = rec;
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
    }
  };

  const canSend = (value.trim().length > 0 || attachments.length > 0) && !isGenerating;

  return (
    <div className="shrink-0 border-t border-white/[0.08] bg-[#0E1116] px-4 sm:px-6 lg:px-10 py-3">
      <div className="max-w-3xl mx-auto">
        {voiceNote && (
          <div className="mb-2 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-lg px-3 py-1.5">
            {voiceNote}
          </div>
        )}

        {/* File attachment preview strip (staged for Google Drive upload: file) */}
        {attachments.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-2">
            {attachments.map((file) => (
              <div
                key={file.id}
                className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-sky-500/10 border border-sky-500/25 text-xs text-sky-200"
              >
                <FileText className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <span className="truncate max-w-[180px]">{file.name}</span>
                <span className="font-mono-tabular text-[11px] text-sky-300/70">
                  {formatBytes(file.size)}
                </span>
                <span className="hidden sm:inline font-mono text-[10px] text-sky-300/60">
                  → upload: file
                </span>
                <button
                  type="button"
                  onClick={() => onRemoveAttachment(file.id)}
                  aria-label={`Remove ${file.name}`}
                  className="text-sky-300/70 hover:text-white ml-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="rounded-2xl border border-white/[0.1] bg-[#141820] focus-within:border-emerald-500/50 transition-colors p-2.5">
          <textarea
            ref={inputRef}
            rows={1}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                if (canSend) onSend();
              }
            }}
            placeholder="Message your n8n AI Agent (Gmail, Drive, Tavily, Sheets, Calendar, Calculator, Code)..."
            aria-label="Message prompt"
            className="w-full resize-none bg-transparent text-[14px] leading-relaxed text-slate-100 placeholder:text-slate-500 focus:outline-none px-1.5 max-h-[180px] studio-scroll"
          />

          <div className="mt-2 pt-2 border-t border-white/[0.06] flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={handleFileChange}
                className="hidden"
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Attach file for Google Drive upload preview"
                aria-label="Attach file"
                className="h-8 px-2 inline-flex items-center gap-1.5 rounded-lg text-xs text-slate-400 hover:text-slate-100 hover:bg-white/[0.06] transition-colors"
              >
                <Paperclip className="w-4 h-4" />
                <span className="hidden sm:inline">Attach</span>
              </button>

              <button
                type="button"
                onClick={toggleVoice}
                title={listening ? 'Stop dictation' : 'Start voice dictation'}
                aria-label={listening ? 'Stop voice dictation' : 'Start voice dictation'}
                className={`h-8 px-2 inline-flex items-center gap-1.5 rounded-lg text-xs transition-colors ${
                  listening
                    ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.06]'
                }`}
              >
                {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span className="hidden sm:inline">{listening ? 'Listening' : 'Voice'}</span>
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="hidden md:inline text-[11px] text-slate-500 font-mono-tabular">
                {enabledToolsCount}/{totalToolsCount} tools active · Enter to send
              </span>

              {isGenerating ? (
                <button
                  type="button"
                  onClick={onStop}
                  aria-label="Stop generation"
                  className="h-8 px-3 rounded-lg bg-rose-500 hover:bg-rose-400 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Square className="w-3 h-3 fill-current" />
                  <span>Stop</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSend}
                  disabled={!canSend}
                  aria-label="Send message"
                  className="h-8 px-3.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:bg-white/[0.06] disabled:text-slate-500 text-[#07140F] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
