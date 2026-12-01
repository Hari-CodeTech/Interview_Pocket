import React, { useState } from 'react';
import { Copy, Check, ChevronRight } from 'lucide-react';

/**
 * Parses inline formatting like **bold text** and `inline code`.
 */
export const formatInlineText = (text) => {
  if (!text) return text;

  // Split by code blocks or bold tags
  const tokens = [];
  const regex = /(\*\*.*?\*\*|`.*?`)/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.substring(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      tokens.push(
        <strong key={match.index} className="fw-bold" style={{ color: 'var(--text-primary)' }}>
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      tokens.push(
        <code
          key={match.index}
          className="font-monospace px-1.5 py-0.5 rounded mx-0.5 border"
          style={{
            backgroundColor: 'rgba(29, 53, 87, 0.08)',
            color: 'var(--color-secondary)',
            fontSize: '0.88em',
            borderColor: 'rgba(29, 53, 87, 0.2)'
          }}
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push(text.substring(lastIndex));
  }

  return tokens.length > 0 ? tokens : text;
};

/**
 * Renders structured technical content with prominent, styled bullet points.
 * Ensures points are not displayed as dense paragraphs, but as clean, readable bullet items.
 */
export default function BulletPointsRenderer({ content, bulletColor = '#1D3557' }) {
  const [copiedIndex, setCopiedIndex] = useState(null);

  if (!content) return null;

  const handleCopy = (codeText, idx) => {
    navigator.clipboard.writeText(codeText);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  // Split into code blocks vs text parts
  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="bullet-content-wrapper" style={{ lineHeight: 1.7, fontSize: '0.96rem', color: 'var(--text-primary)' }}>
      {parts.map((part, index) => {
        // 1. Code Blocks
        if (part.startsWith('```')) {
          const lines = part.slice(3, -3).trim().split('\n');
          const lang = lines[0].trim().toLowerCase();
          const code = (lang === 'java' || lang === 'sql' || lang === 'bash' || lang === 'javascript' || lang === 'html') ? lines.slice(1).join('\n') : lines.join('\n');

          return (
            <div
              key={index}
              className="my-3 overflow-hidden border shadow-sm"
              style={{
                backgroundColor: '#0F172A',
                borderRadius: '12px',
                borderColor: '#1E293B'
              }}
            >
              <div
                className="d-flex align-items-center justify-content-between px-3 py-2 border-bottom"
                style={{ backgroundColor: '#14213D', borderColor: 'rgba(255, 255, 255, 0.1)' }}
              >
                <span className="small font-monospace text-accent fw-bold text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.04em' }}>
                  {lang || 'TERMINAL / CODE'}
                </span>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-light border-0 py-1 px-2 d-flex align-items-center gap-1 small"
                  style={{ fontSize: '0.75rem', borderRadius: '12px' }}
                  onClick={() => handleCopy(code, index)}
                >
                  {copiedIndex === index ? (
                    <>
                      <Check size={14} className="text-success" />
                      <span className="text-success">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy size={14} />
                      <span>Copy Code</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-3 mb-0 font-monospace text-white overflow-x-auto" style={{ fontSize: '0.88rem', tabSize: 4 }}>
                <code>{code}</code>
              </pre>
            </div>
          );
        }

        // 2. Markdown Tables
        if (part.includes('|') && part.includes('---')) {
          const tableLines = part.trim().split('\n').filter(l => l.trim().startsWith('|'));
          if (tableLines.length >= 2) {
            const headers = tableLines[0].split('|').map(c => c.trim()).filter(Boolean);
            const dataRows = tableLines.slice(2).map(r => r.split('|').map(c => c.trim()).filter(Boolean));

            return (
              <div
                key={index}
                className="table-responsive my-3 border shadow-sm"
                style={{ borderRadius: '12px', borderColor: 'var(--border-color)' }}
              >
                <table className="table table-hover mb-0 align-middle">
                  <thead style={{ backgroundColor: 'var(--bg-secondary)' }}>
                    <tr>
                      {headers.map((h, hIdx) => (
                        <th key={hIdx} className="fw-bold small py-2 px-3" style={{ color: 'var(--color-primary)' }}>
                          {formatInlineText(h)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {dataRows.map((row, rIdx) => (
                      <tr key={rIdx}>
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className="small py-2 px-3" style={{ color: 'var(--text-secondary)' }}>
                            {formatInlineText(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }
        }

        // 3. Text Paragraphs & Bullet Points
        const blocks = part.split(/\n\s*\n/);

        return (
          <div key={index} className="d-flex flex-column gap-2.5">
            {blocks.map((block, bIdx) => {
              const trimmed = block.trim();
              if (!trimmed) return null;

              if (trimmed.startsWith('### ')) {
                return (
                  <h4 key={bIdx} className="fw-bold mt-3 mb-1" style={{ color: 'var(--color-primary)', fontSize: '1.18rem' }}>
                    {trimmed.replace('### ', '')}
                  </h4>
                );
              }
              if (trimmed.startsWith('#### ')) {
                return (
                  <h5 key={bIdx} className="fw-bold mt-2 mb-1" style={{ color: 'var(--color-primary)', fontSize: '1.02rem' }}>
                    {trimmed.replace('#### ', '')}
                  </h5>
                );
              }

              if (trimmed.startsWith('> ')) {
                return (
                  <div
                    key={bIdx}
                    className="p-3 my-2 border-start border-4 callout-navy"
                    style={{
                      borderRadius: '0 12px 12px 0',
                      borderLeftColor: '#D4A017 !important'
                    }}
                  >
                    {formatInlineText(trimmed.replace(/^> /gm, ''))}
                  </div>
                );
              }

              const lines = trimmed.split('\n');
              const hasBullets = lines.some(l => l.trim().match(/^([-*•]|\d+\.)\s+/));

              if (hasBullets) {
                return (
                  <div key={bIdx} className="d-flex flex-column gap-2 my-1">
                    {lines.map((line, lIdx) => {
                      const trimmedLine = line.trim();
                      if (!trimmedLine) return null;

                      const bulletMatch = trimmedLine.match(/^([-*•]|\d+\.)\s+(.*)/);
                      if (bulletMatch) {
                        const marker = bulletMatch[1];
                        const text = bulletMatch[2];
                        const isNumber = /^\d+\./.test(marker);

                        return (
                          <div key={lIdx} className="d-flex align-items-start gap-2.5 ps-1">
                            {isNumber ? (
                              <span
                                className="badge rounded-pill mt-1 flex-shrink-0"
                                style={{
                                  backgroundColor: 'rgba(29, 53, 87, 0.12)',
                                  color: bulletColor,
                                  fontSize: '0.72rem',
                                  minWidth: '22px'
                                }}
                              >
                                {marker}
                              </span>
                            ) : (
                              <span
                                className="d-inline-flex align-items-center justify-content-center mt-1.5 flex-shrink-0 rounded-circle"
                                style={{
                                  width: '18px',
                                  height: '18px',
                                  backgroundColor: 'rgba(29, 53, 87, 0.1)',
                                  color: bulletColor
                                }}
                              >
                                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: bulletColor }}></span>
                              </span>
                            )}
                            <div className="flex-grow-1" style={{ color: 'var(--text-secondary)', lineHeight: 1.65 }}>
                              {formatInlineText(text)}
                            </div>
                          </div>
                        );
                      }

                      return (
                        <p key={lIdx} className="mb-1 fw-semibold" style={{ color: 'var(--text-primary)' }}>
                          {formatInlineText(trimmedLine)}
                        </p>
                      );
                    })}
                  </div>
                );
              }

              return (
                <p key={bIdx} className="mb-2" style={{ color: 'var(--text-secondary)', lineHeight: 1.65 }}>
                  {formatInlineText(trimmed)}
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
