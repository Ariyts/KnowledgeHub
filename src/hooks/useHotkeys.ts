import { useEffect, useCallback } from 'react';

interface HotkeyConfig {
  key: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
  handler: () => void;
  description?: string;
}

export function useHotkeys(hotkeys: HotkeyConfig[]) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      for (const hotkey of hotkeys) {
        const keyMatch = event.key.toLowerCase() === hotkey.key.toLowerCase();
        const ctrlMatch = hotkey.ctrlKey ? event.ctrlKey : !event.ctrlKey;
        const metaMatch = hotkey.metaKey ? event.metaKey : !event.metaKey;
        const shiftMatch = hotkey.shiftKey ? event.shiftKey : !event.shiftKey;
        const altMatch = hotkey.altKey ? event.altKey : !event.altKey;

        // For cmd/ctrl shortcuts, we need to check both
        const isCmdOrCtrl = hotkey.ctrlKey || hotkey.metaKey;
        const cmdOrCtrlMatch = isCmdOrCtrl
          ? event.ctrlKey || event.metaKey
          : !event.ctrlKey && !event.metaKey;

        if (keyMatch && cmdOrCtrlMatch && shiftMatch && altMatch) {
          event.preventDefault();
          hotkey.handler();
          return;
        }
      }
    },
    [hotkeys]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);
}

// Global search hotkey (Cmd/Ctrl + K)
export function useGlobalSearchHotkey(callback: () => void) {
  useHotkeys([
    {
      key: 'k',
      ctrlKey: true,
      handler: callback,
      description: 'Open global search',
    },
  ]);
}
