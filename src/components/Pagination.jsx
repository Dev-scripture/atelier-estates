import { ChevronLeft, ChevronRight } from 'lucide-react';

function pageNumbers(page, pages) {
  if (pages <= 7) return Array.from({ length: pages }, (_, index) => index + 1);
  const values = new Set([1, pages, page, page - 1, page + 1]);
  if (page <= 3) [2, 3, 4].forEach((value) => values.add(value));
  if (page >= pages - 2) [pages - 1, pages - 2, pages - 3].forEach((value) => values.add(value));
  const sorted = [...values].filter((value) => value >= 1 && value <= pages).sort((a, b) => a - b);
  const result = [];
  sorted.forEach((value, index) => {
    if (index > 0 && value - sorted[index - 1] > 1) result.push('…');
    result.push(value);
  });
  return result;
}

export default function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  return (
    <nav className="pagination" aria-label="Property results pages">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
      >
        <ChevronLeft size={16} strokeWidth={1.4} />
      </button>
      {pageNumbers(page, pages).map((value, index) =>
        value === '…' ? (
          <span key={`ellipsis-${index}`} className="pagination-ellipsis">
            …
          </span>
        ) : (
          <button
            type="button"
            key={value}
            className={value === page ? 'is-active' : ''}
            onClick={() => onChange(value)}
            aria-current={value === page ? 'page' : undefined}
          >
            {String(value).padStart(2, '0')}
          </button>
        ),
      )}
      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= pages}
        aria-label="Next page"
      >
        <ChevronRight size={16} strokeWidth={1.4} />
      </button>
    </nav>
  );
}
