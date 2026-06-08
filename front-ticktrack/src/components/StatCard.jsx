export default function StatCard({ value, label, icon: Icon }) {
  return (
    <div className="bg-white rounded-2xl border border-neutral-100 p-6 flex items-center gap-4 hover:shadow-md transition-shadow duration-300">
      <div className="w-14 h-14 rounded-xl bg-neutral-50 flex shrink-0 items-center justify-center">
        {Icon && <Icon size={28} className="text-neutral-900" />}
      </div>
      <div>
        <p className="text-3xl font-bold text-neutral-900 tracking-tight">{value}</p>
        <p className="text-sm font-medium text-neutral-500 mt-0.5">{label}</p>
      </div>
    </div>
  );
}
