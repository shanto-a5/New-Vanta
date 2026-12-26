interface HeadingProps {
  children: React.ReactNode;
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  className?: string;
  align?: "left" | "center" | "right";
}

export function Heading({
  children,
  level = 1,
  className = "",
  align = "left",
}: HeadingProps) {
  const alignClasses = {
    left: "text-left",
    center: "text-center",
    right: "text-right",
  };

  const sizes = {
    1: "text-4xl md:text-5xl lg:text-6xl font-light tracking-tight",
    2: "text-3xl md:text-4xl lg:text-5xl font-light tracking-tight",
    3: "text-2xl md:text-3xl font-normal tracking-tight",
    4: "text-xl md:text-2xl font-medium tracking-tight",
    5: "text-lg md:text-xl font-medium",
    6: "text-base md:text-lg font-medium",
  };

  const HeadingTag = `h${level}` as "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

  return (
    <HeadingTag
      className={`
        ${sizes[level]}
        ${alignClasses[align]}
        text-vantage-dark dark:text-vantage-light
        ${className}
      `.trim()
      }>
      {children}
    </HeadingTag>
  );
}