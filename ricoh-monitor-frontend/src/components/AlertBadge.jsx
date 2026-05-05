import { Printer, AlertTriangle, CheckCircle, HelpCircle } from 'lucide-react';

export default function AlertBadge({ status, tonerLevel }) {
  let config = {
    icon: HelpCircle,
    text: status || 'Inconnu',
    bg: 'bg-slate-100',
    textCol: 'text-slate-600',
    border: 'border-slate-200',
  };

  const statusLower = (status || '').toLowerCase();

  if (tonerLevel !== undefined && tonerLevel < 20) {
    config = {
      icon: AlertTriangle,
      text: 'Toner faible',
      bg: 'bg-amber-50',
      textCol: 'text-amber-700',
      border: 'border-amber-200',
    };
  } else if (statusLower.includes('error') || statusLower.includes('erreur')) {
    config = {
      icon: AlertTriangle,
      text: status,
      bg: 'bg-rose-50',
      textCol: 'text-rose-700',
      border: 'border-rose-200',
    };
  } else if (statusLower.includes('idle') || statusLower.includes('en ligne') || statusLower.includes('ready')) {
    config = {
      icon: CheckCircle,
      text: 'En ligne',
      bg: 'bg-emerald-50',
      textCol: 'text-emerald-700',
      border: 'border-emerald-200',
    };
  } else if (statusLower.includes('printing') || statusLower.includes('impression')) {
    config = {
      icon: Printer,
      text: 'Impression',
      bg: 'bg-blue-50',
      textCol: 'text-blue-700',
      border: 'border-blue-200',
    };
  } else if (statusLower.includes('offline') || statusLower.includes('hors ligne')) {
    config = {
      icon: AlertTriangle,
      text: 'Hors ligne',
      bg: 'bg-gray-100',
      textCol: 'text-gray-600',
      border: 'border-gray-300',
    };
  }

  const Icon = config.icon;

  return (
    <div className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${config.bg} ${config.textCol} ${config.border}`}>
      <Icon className="w-3.5 h-3.5 mr-1.5" />
      {config.text}
    </div>
  );
}
