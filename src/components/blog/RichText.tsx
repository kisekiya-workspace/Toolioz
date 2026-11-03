import Link from 'next/link';

const TOKEN = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\)|`[^`]+`)/g;

function isExternalHref(href: string) {
  return href.startsWith('http://') || href.startsWith('https://');
}

export function RichText({ text, as = 'p' }: { text: string; as?: 'p' | 'span' | 'li' }) {
  const parts = text.split(TOKEN);
  const nodes = parts.map((part, index) => {
    const code = part.match(/^`([^`]+)`$/);
    if (code) {
      return (
        <code
          key={index}
          className="rounded bg-zinc-100 px-1 py-0.5 font-mono text-[0.9em] text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200"
        >
          {code[1]}
        </code>
      );
    }

    const bold = part.match(/^\*\*([^*]+)\*\*$/);
    if (bold) {
      return (
        <strong key={index} className="font-semibold text-zinc-950 dark:text-zinc-50">
          {bold[1]}
        </strong>
      );
    }

    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      const label = link[1];
      const href = link[2];
      if (isExternalHref(href)) {
        return (
          <a
            key={index}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-blue-600 underline decoration-blue-600/30 underline-offset-2 hover:decoration-blue-600 dark:text-blue-400"
          >
            {label}
          </a>
        );
      }
      return (
        <Link
          key={index}
          href={href}
          className="font-medium text-blue-600 underline decoration-blue-600/30 underline-offset-2 hover:decoration-blue-600 dark:text-blue-400"
        >
          {label}
        </Link>
      );
    }

    return <span key={index}>{part}</span>;
  });

  if (as === 'li') {
    return <li className="leading-relaxed">{nodes}</li>;
  }
  if (as === 'span') {
    return <span>{nodes}</span>;
  }
  return <p>{nodes}</p>;
}
