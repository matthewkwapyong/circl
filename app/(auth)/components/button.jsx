
export function AuthButton({ children, type, onClick }) {
  return (
    <button
      type={type}
      onClick={onClick}
      className="w-full py-3 px-4 bg-primary text-primary-foreground font-medium rounded-xl shadow-md hover:shadow-lg hover:opacity-90 active:scale-[0.98] transition-all duration-200 font-serif"
    >
      {children}
    </button>
  );
}
