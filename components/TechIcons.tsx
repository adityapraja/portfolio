import React from "react";

export function TechIcon({
  name,
  className = "h-4 w-4",
}: {
  name: string;
  className?: string;
}) {
  switch (name) {
    case "React":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="2" fill="currentColor" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="currentColor" strokeWidth="1.4" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)" stroke="currentColor" strokeWidth="1.4" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );
    case "Next.js":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
          <path d="M8.5 16V8.5L16.5 18.2M15.5 8.5V13.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
        </svg>
      );
    case "TypeScript":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" stroke="currentColor" strokeWidth="1.5" />
          <path d="M7 11.5H12M9.5 11.5V17.5M14.5 16.8C15 17.3 15.7 17.5 16.4 17.5C17.4 17.5 18 17 18 16.2C18 15.4 17.4 15.1 16.3 14.8C15.2 14.5 14.6 14.1 14.6 13.3C14.6 12.4 15.3 11.8 16.3 11.8C17 11.8 17.6 12 18 12.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
        </svg>
      );
    case "JavaScript":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" stroke="currentColor" strokeWidth="1.5" />
          <path d="M11 11.5V16.2C11 17.1 10.4 17.6 9.5 17.6C8.9 17.6 8.4 17.3 8.1 16.9M14.2 16.8C14.7 17.3 15.4 17.5 16.1 17.5C17.1 17.5 17.7 17 17.7 16.2C17.7 15.4 17.1 15.1 16 14.8C14.9 14.5 14.3 14.1 14.3 13.3C14.3 12.4 15 11.8 16 11.8C16.7 11.8 17.3 12 17.7 12.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
        </svg>
      );
    case "Node.js":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 3L19.8 7.5V16.5L12 21L4.2 16.5V7.5L12 3Z" stroke="currentColor" strokeWidth="1.5" />
          <path d="M9.5 14.5V9.5L14.5 14.5V9.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
        </svg>
      );
    case "Express":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4 15V9H10M4 12H9M13.5 9L19.5 15M19.5 9L13.5 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
        </svg>
      );
    case "PostgreSQL":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <ellipse cx="12" cy="6.5" rx="7" ry="2.8" stroke="currentColor" strokeWidth="1.5" />
          <path d="M5 6.5V12C5 13.5 8.1 14.8 12 14.8C15.9 14.8 19 13.5 19 12V6.5M5 12V17.5C5 19 8.1 20.3 12 20.3C15.9 20.3 19 19 19 17.5V12" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case "MongoDB":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 3C15.5 7 16.8 10.5 16.8 13.8C16.8 16.8 14.7 19.2 12 20.5C9.3 19.2 7.2 16.8 7.2 13.8C7.2 10.5 8.5 7 12 3Z" stroke="currentColor" strokeWidth="1.5" />
          <path d="M12 9V21.5" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );
    case "Redis":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 4L20 7.5L12 11L4 7.5L12 4Z" stroke="currentColor" strokeWidth="1.4" />
          <path d="M4 12L12 15.5L20 12M4 16.5L12 20L20 16.5" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );
    case "Docker":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4 13.5H19.5C19.2 16.8 16.5 19 12.2 19C7.8 19 4.5 16.8 4 13.5Z" stroke="currentColor" strokeWidth="1.5" />
          <rect x="6" y="10" width="2.5" height="2.5" stroke="currentColor" strokeWidth="1.2" />
          <rect x="9.5" y="10" width="2.5" height="2.5" stroke="currentColor" strokeWidth="1.2" />
          <rect x="13" y="10" width="2.5" height="2.5" stroke="currentColor" strokeWidth="1.2" />
          <rect x="9.5" y="6.5" width="2.5" height="2.5" stroke="currentColor" strokeWidth="1.2" />
          <rect x="13" y="6.5" width="2.5" height="2.5" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      );
    case "GitHub Actions":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="7" cy="7" r="2.2" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="17" cy="7" r="2.2" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="12" cy="17" r="2.2" stroke="currentColor" strokeWidth="1.5" />
          <path d="M7 9.2V12C7 13.5 9 14.5 12 14.8M17 9.2V12C17 13.5 15 14.5 12 14.8" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );
    case "Linux":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M5 7L10 12L5 17M12 17H19" stroke="currentColor" strokeWidth="1.7" strokeLinecap="square" />
        </svg>
      );
    case "Python":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 4C9 4 8.5 5.4 8.5 7V9H12.5V10H7C5.3 10 4 11.2 4 13.5C4 15.8 5.3 17 7 17H8.5V14.8C8.5 13.3 9.7 12 11.3 12H14.5C15.9 12 17 10.9 17 9.5V7C17 5.3 15.4 4 12 4Z" stroke="currentColor" strokeWidth="1.4" />
          <path d="M12 20C15 20 15.5 18.6 15.5 17V15H11.5V14H17C18.7 14 20 12.8 20 10.5C20 8.2 18.7 7 17 7H15.5" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );
    case "SQL":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="5" width="16" height="14" stroke="currentColor" strokeWidth="1.5" />
          <path d="M4 9.5H20M9.5 9.5V19M14.5 9.5V19" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );
    case "Vercel":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 5L20 19H4L12 5Z" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="5" y="5" width="14" height="14" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
  }
}
