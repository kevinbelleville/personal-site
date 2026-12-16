import { Fragment, ReactNode } from 'react';
import { Link } from 'react-router-dom';

function renderInline(text: string): ReactNode[] {
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return <em key={idx}>{part.slice(1, -1)}</em>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={idx}>{part.slice(1, -1)}</code>;
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      if (href.startsWith('/')) {
        return (
          <Link key={idx} to={href}>
            {label}
          </Link>
        );
      }
      return (
        <a key={idx} href={href} target="_blank" rel="noreferrer">
          {label}
        </a>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

export function MarkdownContent({ content }: { content: string }) {
  const blocks = content.split(/\r?\n\r?\n/);

  return (
    <>
      {blocks.map((block, index) => {
        const trimmed = block.trim();
        if (!trimmed) return null;

        if (trimmed.startsWith('### ')) {
          return <h3 key={index}>{renderInline(trimmed.slice(4))}</h3>;
        }
        if (trimmed.startsWith('## ')) {
          return <h2 key={index}>{renderInline(trimmed.slice(3))}</h2>;
        }
        if (trimmed.startsWith('# ')) {
          return <h1 key={index}>{renderInline(trimmed.slice(2))}</h1>;
        }
        if (trimmed.startsWith('> ')) {
          const quote = trimmed
            .split(/\r?\n/)
            .map((line) => line.replace(/^>\s?/, ''))
            .join(' ');
          return <blockquote key={index}>{renderInline(quote)}</blockquote>;
        }

        const lines = trimmed.split(/\r?\n/);
        if (lines.every((line) => line.trim().startsWith('- '))) {
          return (
            <ul key={index}>
              {lines.map((line, liIndex) => (
                <li key={liIndex}>{renderInline(line.trim().slice(2))}</li>
              ))}
            </ul>
          );
        }

        return <p key={index}>{renderInline(lines.join(' '))}</p>;
      })}
    </>
  );
}
