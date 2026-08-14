export default function PresenceDot({ online, showLabel = true, className = "" }) {
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <span
        className={`inline-block rounded-full ${online ? "bg-emerald-500" : "bg-slate-300"}`}
        style={{ width: 8, height: 8 }}
        title={online ? "Online" : "Offline"}
      />
      {showLabel && (
        <span className={`text-xs font-medium ${online ? "text-emerald-700" : "text-slate"}`}>
          {online ? "Online" : "Offline"}
        </span>
      )}
    </span>
  );
}
