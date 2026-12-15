export default function Logo({ size = 38 }) {
  return (
    <svg
      className="logo"
      width={size}
      height={size}
      viewBox="0 0 40 40"
      role="img"
      aria-label="NetHero"
    >
      <defs>
        <linearGradient id="logo-gradient" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#22d3ee" />
          <stop offset="0.55" stopColor="#8b5cf6" />
          <stop offset="1" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      <g
        fill="none"
        stroke="url(#logo-gradient)"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path className="logo__link logo__link--main" d="M9 31V9l22 22V9" pathLength="1" />
        <path className="logo__link logo__link--alt" d="M9 9l22 22" pathLength="1" />
      </g>
      <g>
        <circle className="logo__node" cx="9" cy="31" r="2.7" fill="#e7eef9" />
        <circle className="logo__node" cx="31" cy="9" r="2.7" fill="#e7eef9" />
        <circle className="logo__node logo__node--core" cx="20" cy="20" r="2" fill="#22d3ee" />
      </g>
    </svg>
  );
}
