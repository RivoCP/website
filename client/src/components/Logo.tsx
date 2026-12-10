export function RivoLogo({ size = 28 }: { size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 256 256"
      width={size}
      height={size}
      className="shrink-0"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="rivo-bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0b1529" />
          <stop offset="100%" stopColor="#050a14" />
        </linearGradient>
        <linearGradient id="rivo-flow" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="55%" stopColor="#2dd4bf" />
          <stop offset="100%" stopColor="#10b981" />
        </linearGradient>
      </defs>
      <rect width="256" height="256" rx="56" fill="url(#rivo-bg)" />
      <path
        d="M70 62 H138 C168 62 186 79 186 105 C186 127 172 142 150 146 L188 196 H158 L124 149 H96 V196 H70 Z M96 86 V125 H135 C150 125 160 117 160 105 C160 94 150 86 135 86 Z"
        fill="url(#rivo-flow)"
      />
      <circle cx="128" cy="76" r="11" fill="#38bdf8" />
      <circle cx="84" cy="128" r="11" fill="#38bdf8" />
      <circle cx="132" cy="128" r="11" fill="#34d399" />
    </svg>
  );
}
