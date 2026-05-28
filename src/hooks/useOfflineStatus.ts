import { useState, useEffect } from 'react';
import * as Network from 'expo-network';

/**
 * Custom hook to monitor device network status.
 * Returns true if the device has no internet connection or internet is unreachable.
 */
export function useOfflineStatus(): boolean {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const checkNetwork = async () => {
      try {
        const state = await Network.getNetworkStateAsync();
        if (isMounted) {
          // If not connected or internet is explicitly unreachable, consider offline
          const offline = state.isConnected === false || state.isInternetReachable === false;
          setIsOffline(offline);
        }
      } catch {
        if (isMounted) setIsOffline(false);
      }
    };

    // Run initial check
    checkNetwork();

    // Poll every 8 seconds for connection updates (standard fallback for expo-network)
    const intervalId = setInterval(checkNetwork, 8000);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, []);

  return isOffline;
}
