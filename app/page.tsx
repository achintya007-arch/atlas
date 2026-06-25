import { AtlasShell } from '@/features/shell/AtlasShell';

/**
 * The single route. AtlasShell is a client component that reads only from
 * IndexedDB inside effects, so it renders a calm placeholder during SSR and
 * hydrates into the live app. It hosts the NOW (default) and TODAY projections.
 * The cached shell is what launches from the home screen, instantly and offline.
 */
export default function Page() {
  return <AtlasShell />;
}
