import { SearchX } from 'lucide-react';

export default function EmptyState({
  title = 'Nothing here yet.',
  description = 'Try adjusting your search or exploring another collection.',
  action,
}) {
  return (
    <div className="empty-state">
      <SearchX size={26} strokeWidth={1.2} />
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}
