import { useEffect } from 'react';
import { Eye, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { getViewAs, stopViewAs } from '@/lib/admin/viewAs';

export const ViewAsBanner = () => {
  const target = getViewAs();
  useEffect(() => {
    const onBlocked = () => toast.info('Look only: nothing was saved while viewing as this user.');
    window.addEventListener('tavara:view-as-blocked', onBlocked);
    return () => window.removeEventListener('tavara:view-as-blocked', onBlocked);
  }, []);
  if (!target) return null;
  return (
    <div className="sticky top-0 z-[60] w-full bg-amber-500 text-amber-950 px-3 py-2 text-sm shadow">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2 font-medium">
          <Eye className="h-4 w-4 shrink-0" />
          Viewing as {target.name} ({target.role}), look only. Saving is turned off. Some private details may show what you can see as an admin.
        </span>
        <Button size="sm" variant="secondary" onClick={stopViewAs}>
          <X className="h-4 w-4 mr-1" /> Exit view
        </Button>
      </div>
    </div>
  );
};
