import { useCallback, useState } from 'react';

/**
 * Provides a consistent refreshing state wrapper for ScrollView / FlatList RefreshControl.
 */
export function useAppRefresh(onRefreshFn: () => Promise<void>) {
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await onRefreshFn();
    } finally {
      setRefreshing(false);
    }
  }, [onRefreshFn]);

  return { refreshing, onRefresh };
}
