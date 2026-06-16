export function Logo() {
  return (
    <div className="flex items-center gap-3">
      {/* Logo placeholder */}
      <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-md">
        <span className="text-primary-foreground font-display font-bold text-xl">P</span>
      </div>
      <span className="text-2xl font-display font-semibold text-foreground tracking-tight">
        Perspective
      </span>
    </div>
  );
}
