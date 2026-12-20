import {
  Calculator,
  CalendarDays,
  Code2,
  Globe,
  HardDriveUpload,
  Mail,
  Table2,
} from 'lucide-react';
import type { McpToolId } from '../types/mcp';

interface ToolIconProps {
  toolId: McpToolId;
  className?: string;
}

export function ToolIcon({ toolId, className = 'w-4 h-4' }: ToolIconProps) {
  switch (toolId) {
    case 'gmail':
      return <Mail className={className} />;
    case 'drive':
      return <HardDriveUpload className={className} />;
    case 'tavily':
      return <Globe className={className} />;
    case 'calculator':
      return <Calculator className={className} />;
    case 'sheets':
      return <Table2 className={className} />;
    case 'calendar':
      return <CalendarDays className={className} />;
    case 'code':
      return <Code2 className={className} />;
    default:
      return <Code2 className={className} />;
  }
}

export function getToolColorClasses(toolId: McpToolId): { icon: string; surface: string; dot: string } {
  switch (toolId) {
    case 'gmail':
      return {
        icon: 'text-rose-400',
        surface: 'bg-rose-500/10 border-rose-500/20',
        dot: 'bg-rose-400',
      };
    case 'drive':
      return {
        icon: 'text-sky-400',
        surface: 'bg-sky-500/10 border-sky-500/20',
        dot: 'bg-sky-400',
      };
    case 'tavily':
      return {
        icon: 'text-amber-400',
        surface: 'bg-amber-500/10 border-amber-500/20',
        dot: 'bg-amber-400',
      };
    case 'calculator':
      return {
        icon: 'text-violet-400',
        surface: 'bg-violet-500/10 border-violet-500/20',
        dot: 'bg-violet-400',
      };
    case 'sheets':
      return {
        icon: 'text-emerald-400',
        surface: 'bg-emerald-500/10 border-emerald-500/20',
        dot: 'bg-emerald-400',
      };
    case 'calendar':
      return {
        icon: 'text-teal-400',
        surface: 'bg-teal-500/10 border-teal-500/20',
        dot: 'bg-teal-400',
      };
    case 'code':
    default:
      return {
        icon: 'text-slate-300',
        surface: 'bg-slate-500/15 border-slate-500/25',
        dot: 'bg-slate-400',
      };
  }
}
