import Link from 'next/link';

export default function ActionCard({ title, description, href, icon: Icon, variant = 'default' }) {
  const variants = {
    default: 'border-border hover:border-neutral-300',
    entry: 'border-border hover:border-neutral-300',
    exit: 'border-border hover:border-neutral-300',
    justify: 'border-border hover:border-neutral-300',
  };

  const iconBg = variant === 'justify' ? 'bg-neutral-100' : 'bg-neutral-900';
  const iconColor = variant === 'justify' ? 'text-neutral-900' : 'text-white';

  return (
    <Link href={href} className={`block bg-white rounded-2xl border ${variants[variant]} p-5 transition-all duration-300 hover:shadow-md group`}>
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-xl flex shrink-0 items-center justify-center transition-transform duration-300 group-hover:scale-105 ${iconBg}`}>
          {Icon && <Icon size={24} className={iconColor} />}
        </div>
        <div className="flex-1 text-left">
          <h3 className="font-bold text-neutral-900 text-base leading-tight">{title}</h3>
          {description && <p className="text-sm text-neutral-500 mt-0.5 leading-tight">{description}</p>}
        </div>
      </div>
    </Link>
  );
}
