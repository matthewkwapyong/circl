
export function AuthInput({
  label,
  type,
  placeholder,
  value,
  onChange,
	required,
	name,
  ...props
}) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-foreground ">
        {label}
      </label>
      <input
        type={type}
        placeholder={placeholder}
				value={value}
				name={name}
        onChange={onChange}
				required={required}
        {...props}
        className="w-full px-4 py-3 rounded-xl border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all duration-200 shadow-sm hover:border-primary/50 "
      />
    </div>
  );
}
