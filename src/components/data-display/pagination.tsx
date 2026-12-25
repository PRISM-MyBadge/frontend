"use client";

export function Pagination({
  page,
  pageSize,
  total,
  totalPages,
  loading,
  onPageChange,
  onPageSizeChange,
}: {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  loading?: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}) {
  return (
    <div className="pagination">
      <div className="pagination-summary">
        <span>{total} results</span>
        <label>
          <span>Rows</span>
          <select className="field pagination-size" value={pageSize} onChange={(event) => onPageSizeChange(Number(event.target.value))}>
            {[10, 20, 50, 100].map((size) => <option key={size} value={size}>{size}</option>)}
          </select>
        </label>
      </div>
      <div className="pagination-actions">
        <button className="btn btn-secondary" type="button" disabled={page <= 1 || loading} onClick={() => onPageChange(1)}>First</button>
        <button className="btn btn-secondary" type="button" disabled={page <= 1 || loading} onClick={() => onPageChange(page - 1)}>Previous</button>
        <span className="pagination-page">Page {page} of {Math.max(totalPages, 1)}</span>
        <button className="btn btn-secondary" type="button" disabled={page >= totalPages || loading} onClick={() => onPageChange(page + 1)}>Next</button>
        <button className="btn btn-secondary" type="button" disabled={page >= totalPages || loading} onClick={() => onPageChange(totalPages)}>Last</button>
      </div>
    </div>
  );
}
