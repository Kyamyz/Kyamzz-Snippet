export default function SnippetLoading() {
  return (
    <div className="page-wrap detail-page snippet-loading" aria-label="Loading snippet">
      <div className="skeleton skeleton-back" />
      <div className="skeleton skeleton-pill" />
      <div className="skeleton skeleton-title" />
      <div className="skeleton skeleton-description" />
      <div className="skeleton-code-card">
        <div className="skeleton skeleton-code-toolbar" />
        <div className="skeleton skeleton-code-lines" />
      </div>
    </div>
  );
}
