/** The sun mark. Same drawing as src/app/icon.svg, cropped to its edges. */
export const Logo = ({ className }: { className?: string }) => (
  <svg viewBox="4 4 56 56" fill="currentColor" aria-hidden className={className}>
    <circle cx="32" cy="32" r="11.5" />
    <path d="M46.9 30.5L58.8 28.3L58.8 35.7L46.9 33.5ZM45.7 38.1L57.0 42.2L53.3 48.5L44.2 40.8ZM40.8 44.2L48.5 53.3L42.2 57.0L38.1 45.7ZM33.5 46.9L35.7 58.8L28.3 58.8L30.5 46.9ZM25.9 45.7L21.8 57.0L15.5 53.3L23.2 44.2ZM19.8 40.8L10.7 48.5L7.0 42.2L18.3 38.1ZM17.1 33.5L5.2 35.7L5.2 28.3L17.1 30.5ZM18.3 25.9L7.0 21.8L10.7 15.5L19.8 23.2ZM23.2 19.8L15.5 10.7L21.8 7.0L25.9 18.3ZM30.5 17.1L28.3 5.2L35.7 5.2L33.5 17.1ZM38.1 18.3L42.2 7.0L48.5 10.7L40.8 19.8ZM44.2 23.2L53.3 15.5L57.0 21.8L45.7 25.9Z" />
  </svg>
);
