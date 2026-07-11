import logo from "@/assets/graywork-logo.png";

interface Props {
  className?: string;
  showWordmark?: boolean;
  tone?: "dark" | "light";
}

export function GrayworkLogo({ className = "", showWordmark = true, tone = "dark" }: Props) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <img
        src={logo}
        alt="Graywork"
        width={32}
        height={32}
        className={`h-8 w-8 object-contain ${tone === "light" ? "invert" : ""}`}
      />
      {showWordmark && (
        <span
          className={`text-lg font-bold tracking-tight ${
            tone === "light" ? "text-sidebar-foreground" : "text-foreground"
          }`}
        >
          Graywork
        </span>
      )}
    </div>
  );
}
