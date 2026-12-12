type PizzaHubLogoProps = {
  inverse?: boolean;
};

export function PizzaHubLogo({ inverse = false }: PizzaHubLogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="flex size-9 items-center justify-center rounded-xl bg-primary shadow-sm">
        <svg
          aria-hidden="true"
          className="size-5"
          viewBox="0 0 32 32"
          fill="none"
        >
          <path
            d="M5.5 9.4C12.2 5.6 20.5 4.8 27.3 7.6L17.4 27.8L5.5 9.4Z"
            fill="#FFF7EB"
          />
          <path
            d="M5.8 9.4C12.3 5.8 20.4 5 27 7.6"
            stroke="#E6B45A"
            strokeLinecap="round"
            strokeWidth="2.4"
          />
          <circle cx="11.5" cy="11.8" r="1.45" fill="#8F2B22" />
          <circle cx="19.2" cy="9.5" r="1.45" fill="#8F2B22" />
          <circle cx="16.3" cy="17.2" r="1.45" fill="#8F2B22" />
        </svg>
      </span>
      <span
        className={`font-heading text-lg font-bold tracking-[-0.04em] ${
          inverse ? "text-background" : "text-foreground"
        }`}
      >
        Pizza<span className="text-primary">Hub</span>
      </span>
    </span>
  );
}
