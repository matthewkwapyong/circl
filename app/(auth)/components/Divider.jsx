export function Divider() {
  return (
    <div className="flex items-center gap-4">
      <div className="flex-1 h-px bg-border" />
      <span className="text-muted-foreground text-sm">or</span>
      <div className="flex-1 h-px bg-border" />
    </div>
  );
}
