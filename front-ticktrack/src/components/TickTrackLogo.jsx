export default function TickTrackLogo({ className = '' }) {
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <div className="w-16 h-16 bg-neutral-900 rounded-2xl flex items-center justify-center">
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M8 32V12L14 22L20 8L26 22L32 12V32" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
      <div>
        <p className="text-lg font-bold text-neutral-900">Contamos com você!</p>
        <p className="text-xs text-neutral-500">TickTrack - Sistema de Ponto Eletrônico para sua empresa</p>
      </div>
    </div>
  );
}
