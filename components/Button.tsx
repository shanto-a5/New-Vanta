"use client";

import { forwardRef, useRef } from "react";

interface ButtonProps {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(({
  children,
  variant = "primary",
  size = "md",
  className = "",
  onClick,
  disabled = false,
  type = "button",
}: ButtonProps, forwardedRef) => {
  const baseStyles = "inline-flex items-center justify-center font-medium transition-all duration-200";

  const variants = {
    primary:
      "bg-vantage-dark text-vantage-light hover:bg-vantage-charcoal shadow-sm",
    secondary:
      "bg-luxury-gold text-vantage-dark hover:opacity-90 shadow-sm",
    outline:
      "border border-vantage-gray text-vantage-dark hover:bg-vantage-light",
    ghost: "text-vantage-dark hover:bg-vantage-gray",
  };

  const sizes = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-base",
    lg: "px-8 py-4 text-lg",
  };

  return (
    <button
      ref={forwardedRef}
      type={type}
      className={`
        ${baseStyles}
        ${variants[variant]}
        ${sizes[size]}
        ${disabled ? "opacity-50 cursor-not-allowed" : "hover:scale-[1.02]"}
        ${className}
      `.trim()}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
});

Button.displayName = "Button";