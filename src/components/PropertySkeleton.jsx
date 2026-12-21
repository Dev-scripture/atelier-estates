export default function PropertySkeleton({ count = 6 }) {
  return (
    <div className="property-grid property-grid-standard" aria-hidden="true">
      {Array.from({ length: count }).map((_, index) => (
        <div className="property-skeleton" key={index}>
          <div className="skeleton-block skeleton-image" />
          <div className="skeleton-block skeleton-line skeleton-line-short" />
          <div className="skeleton-block skeleton-line" />
          <div className="skeleton-block skeleton-line skeleton-line-mid" />
        </div>
      ))}
    </div>
  );
}
