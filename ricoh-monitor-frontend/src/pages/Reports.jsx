import ReportPanel from '../components/ReportPanel';

export default function Reports() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Rapports & Exports</h1>
        <p className="text-slate-500 mt-1">Exportez les données du parc ou planifiez des envois par email.</p>
      </div>

      <div className="max-w-4xl">
        <ReportPanel />
      </div>
    </div>
  );
}
