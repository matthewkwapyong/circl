import { Button } from "@/components/ui/button";
export function AuthButton({ children, type = 'button', onClick, ...props }) {
	return (
		<Button
			type={type}
			onClick={onClick}
			className="w-full bg-primary hover:bg-primary/90 text-primary-foreground  font-semibold rounded-2xl py-6"
      {...props}
    >
      {children}
    </Button>
  );
}
