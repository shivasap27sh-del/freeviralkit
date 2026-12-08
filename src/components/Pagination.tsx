import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  basePath: string;
}

export default function Pagination({ currentPage, totalPages, basePath }: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = [];
  const maxVisiblePages = 5;

  let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
  const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

  if (endPage - startPage + 1 < maxVisiblePages) {
    startPage = Math.max(1, endPage - maxVisiblePages + 1);
  }

  for (let i = startPage; i <= endPage; i++) {
    pages.push(i);
  }

  const itemClass =
    'w-10 h-10 flex items-center justify-center rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 hover:text-red-600 dark:hover:text-red-400 hover:border-red-500/40 transition-colors font-medium text-sm tabular-nums';

  return (
    <nav aria-label="Blog pagination" className="flex items-center justify-center gap-2 mt-14 mb-6">
      {currentPage > 1 ? (
        <Link
          href={currentPage === 2 ? basePath : `${basePath}/page/${currentPage - 1}`}
          className="p-2 min-w-[40px] min-h-[40px] rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:border-red-500/40 transition-colors flex items-center justify-center"
          aria-label="Previous Page"
        >
          <ChevronLeft className="w-5 h-5" />
        </Link>
      ) : (
        <span className="p-2 min-w-[40px] min-h-[40px] rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200/70 dark:border-white/[0.04] text-slate-300 dark:text-zinc-700 cursor-not-allowed flex items-center justify-center">
          <ChevronLeft className="w-5 h-5" />
        </span>
      )}

      {startPage > 1 && (
        <>
          <Link href={basePath} className={itemClass}>
            1
          </Link>
          {startPage > 2 && <span className="text-slate-400">...</span>}
        </>
      )}

      {pages.map((page) => (
        <Link
          key={page}
          href={page === 1 ? basePath : `${basePath}/page/${page}`}
          className={`w-10 h-10 flex items-center justify-center rounded-xl border transition-colors font-semibold text-sm tabular-nums ${
            currentPage === page
              ? 'bg-red-600 text-white border-red-600 shadow-sm shadow-red-600/25'
              : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 hover:text-red-600 dark:hover:text-red-400 hover:border-red-500/40'
          }`}
          aria-current={currentPage === page ? 'page' : undefined}
        >
          {page}
        </Link>
      ))}

      {endPage < totalPages && (
        <>
          {endPage < totalPages - 1 && <span className="text-slate-400">...</span>}
          <Link href={`${basePath}/page/${totalPages}`} className={itemClass}>
            {totalPages}
          </Link>
        </>
      )}

      {currentPage < totalPages ? (
        <Link
          href={`${basePath}/page/${currentPage + 1}`}
          className="p-2 min-w-[40px] min-h-[40px] rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:border-red-500/40 transition-colors flex items-center justify-center"
          aria-label="Next Page"
        >
          <ChevronRight className="w-5 h-5" />
        </Link>
      ) : (
        <span className="p-2 min-w-[40px] min-h-[40px] rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200/70 dark:border-white/[0.04] text-slate-300 dark:text-zinc-700 cursor-not-allowed flex items-center justify-center">
          <ChevronRight className="w-5 h-5" />
        </span>
      )}
    </nav>
  );
}
