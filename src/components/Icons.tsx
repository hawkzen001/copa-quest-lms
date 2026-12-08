import {
  Briefcase,
  Code2,
  Cpu,
  Database,
  FileSpreadsheet,
  Flame,
  Layers,
  Power,
  ShieldCheck,
  Target,
  Terminal,
  Trophy,
  Zap,
} from 'lucide-react';

export function ModuleIcon({ name, size = 20 }: { name: string; size?: number }) {
  switch (name) {
    case 'cpu':
      return <Cpu size={size} aria-hidden="true" />;
    case 'file-spreadsheet':
      return <FileSpreadsheet size={size} aria-hidden="true" />;
    case 'shield-check':
      return <ShieldCheck size={size} aria-hidden="true" />;
    case 'code-2':
      return <Code2 size={size} aria-hidden="true" />;
    case 'database':
      return <Database size={size} aria-hidden="true" />;
    case 'terminal':
      return <Terminal size={size} aria-hidden="true" />;
    case 'briefcase':
      return <Briefcase size={size} aria-hidden="true" />;
    default:
      return <Cpu size={size} aria-hidden="true" />;
  }
}

export function BadgeIcon({ name, size = 22 }: { name: string; size?: number }) {
  switch (name) {
    case 'power':
      return <Power size={size} aria-hidden="true" />;
    case 'zap':
      return <Zap size={size} aria-hidden="true" />;
    case 'target':
      return <Target size={size} aria-hidden="true" />;
    case 'flame':
      return <Flame size={size} aria-hidden="true" />;
    case 'layers':
      return <Layers size={size} aria-hidden="true" />;
    case 'terminal':
      return <Terminal size={size} aria-hidden="true" />;
    case 'trophy':
      return <Trophy size={size} aria-hidden="true" />;
    default:
      return <Trophy size={size} aria-hidden="true" />;
  }
}
