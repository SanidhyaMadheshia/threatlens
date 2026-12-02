import { Button } from '../components/Button.jsx';
import { PageSkeleton } from '../components/PageSkeleton.jsx';
import { StateMessage } from '../components/StateMessage.jsx';
import { useKev } from './providers/KevDataProvider.jsx';

/** Renders loading / error states until the repository is ready, then calls `children(repo)`. */
export function DataGate({ children }) {
  const { status, repo, error, retry } = useKev();
  if (status === 'loading') return <PageSkeleton />;
  if (status === 'error')
    return (
      <StateMessage
        kind="error"
        title="Couldn't load the KEV catalog"
        action={
          <Button variant="primary" onClick={retry}>
            Try again
          </Button>
        }
      >
        <p>{error?.message ?? 'Unknown error'}</p>
        <p>
          Run <code>npm run fetch-data</code> to refresh the local snapshot.
        </p>
      </StateMessage>
    );
  return children(repo);
}
