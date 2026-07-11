"use client"

import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { useTheme } from "next-themes"
import { Toaster as Sonner } from "sonner";
import { useEffect, useState } from "react";

const Toaster = ({
  ...props
}) => {
  const { theme = "system" } = useTheme()
  const [position, setPosition] = useState("bottom-right");

  useEffect(() => {
    const handleResize = () => {
      setPosition(window.innerWidth < 768 ? "top-center" : "bottom-right");
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <Sonner
      theme={theme}
      position={position}
      className="toaster group"
      style={{
        "--normal-bg": "#1a1a1a",
        "--normal-border": "rgba(255,255,255,0.07)",
        "--normal-text": "#EDE8E1",
      }}
      toastOptions={{
        style: {
          background: "#1a1a1a",
          border: "1px solid rgba(255,255,255,0.07)",
          borderRadius: "20px",
          boxShadow: "0 8px 40px rgba(0,0,0,0.55), 0 1px 0 rgba(255,255,255,0.04) inset",
          color: "#EDE8E1",
          padding: "14px 16px",
        },
        classNames: {
          toast: "group toast",
          title: "group-[.toast]:font-semibold group-[.toast]:text-[13.5px] group-[.toast]:text-[#EDE8E1]",
          description: "group-[.toast]:text-[#9A9386] group-[.toast]:text-sm group-[.toast]:mt-0.5",
          actionButton:
            "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground group-[.toast]:font-medium !rounded-lg",
          cancelButton:
            "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground group-[.toast]:font-medium !rounded-lg",
        },
      }}
      icons={{
        success: <CircleCheckIcon className="size-4 text-green-500" />,
        info: <InfoIcon className="size-4 text-blue-500" />,
        warning: <TriangleAlertIcon className="size-4 text-amber-500" />,
        error: <OctagonXIcon className="size-4 text-red-500" />,
        loading: <Loader2Icon className="size-4 animate-spin text-primary" />,
      }}
      {...props} />
  );
}

export { Toaster }
