interface Props {
  className?: string;
  showWordmark?: boolean;
  tone?: "dark" | "light";
  size?: number;
  animate?: boolean;
}

export function GrayworkLogo({ className = "", showWordmark = true, tone = "dark", size = 32, animate = false }: Props) {
  const textColorClass = tone === "light" ? "text-sidebar-foreground" : "text-foreground";
  
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <svg
        viewBox="0 0 100 100"
        width={size}
        height={size}
        className="shrink-0"
      >
        {/* Path 1: Outer G Loop (slides down/fades) */}
        <path
          d="M 84.6,35 A 40,40 0 1,0 40.5,93.86 L 40.5,80.8 A 27.5,27.5 0 1,1 73.8,41.2 Z"
          className={`fill-current ${tone === "light" ? "text-sidebar-foreground" : "text-foreground/90"} ${
            animate ? "animate-logo-top opacity-0" : "opacity-100"
          }`}
        />
        
        {/* Path 2: Center Pillar / Building (slides left/fades) */}
        <path
          d="M 40.5,49 L 50.5,42 L 50.5,95 A 40,40 0 0,1 40.5,93.86 Z"
          className={`fill-current ${tone === "light" ? "text-sidebar-foreground" : "text-foreground/80"} ${
            animate ? "animate-logo-left opacity-0" : "opacity-100"
          }`}
        />
        
        {/* Path 3: Right Hook of the G (slides right/fades) */}
        <path
          d="M 57.5,46.5 L 76.5,46.5 L 76.5,79 A 40,40 0 0,1 53,94 L 53,79.5 L 61,70 Z"
          className={`fill-current ${tone === "light" ? "text-sidebar-foreground" : "text-foreground/95"} ${
            animate ? "animate-logo-right opacity-0" : "opacity-100"
          }`}
        />
      </svg>
      {showWordmark && (
        <span
          className={`font-extrabold tracking-tight select-none ${
            tone === "light" ? "text-sidebar-foreground" : "text-foreground"
          } ${animate ? "animate-fade-in-up opacity-0" : "opacity-100"}`}
          style={{ 
            fontSize: `${Math.max(14, size * 0.45)}px`,
            animationDelay: animate ? "0.7s" : undefined,
            animationFillMode: animate ? "both" : undefined
          }}
        >
          Graywork
        </span>
      )}
    </div>
  );
}
