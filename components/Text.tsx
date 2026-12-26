interface TextProps {
  children: React.ReactNode;
  variant?: "body" | "small" | "muted";
  className?: string;
  align?: "left" | "center" | "right";
}

export function Text({
  children,
  variant = "body",
  className = "",
  align = "left",
}: TextProps) {
  const alignClasses = {
    left: "text-left",
    center: "text-center",
    right: "text-right",
  };

  const variants = {
    body: "text-base text-vantage-dark dark:text-vantage-light",
    small: "text-sm text-vantage-gray dark:text-vantage-gray",
    muted: "text-sm text-vantage-gray",
  };

  return (
    <p
      className={`
        ${variants[variant]}
        ${alignClasses[align]}
        ${className}
      `.trim()
      }>
      {children}
    </p>
  );
}