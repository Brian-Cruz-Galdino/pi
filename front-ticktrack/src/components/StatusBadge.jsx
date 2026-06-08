export default function StatusBadge({ type }) {
  const styles = {
    entry: 'bg-green-50 text-green-700 border-green-200',
    exit: 'bg-red-50 text-red-700 border-red-200',
    justify: 'bg-amber-50 text-amber-700 border-amber-200',
    absent: 'bg-red-50 text-red-700 border-red-200',
    late: 'bg-amber-50 text-amber-700 border-amber-200',
    ontime: 'bg-green-50 text-green-700 border-green-200',
  };

  const labels = {
    entry: 'Entrada',
    exit: 'Saída',
    justify: 'Justificativa',
    absent: 'Falta',
    late: 'Atraso',
    ontime: 'No horário',
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${styles[type] || styles.entry}`}>
      {labels[type] || type}
    </span>
  );
}
