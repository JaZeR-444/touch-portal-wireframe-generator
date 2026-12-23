import { useState, useEffect, useCallback, useRef } from 'react';
import { useSqlite } from './useSqlite';

export function useLayoutLibrary() {
  const sqlite = useSqlite();
  const [layouts, setLayouts] = useState(() => {
    try {
      const saved = localStorage.getItem('tp_saved_layouts');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const syncInProgress = useRef(false);

  // Sync function to merge localStorage and SQLite
  const syncDatabases = useCallback(async () => {
    if (!sqlite.isDbReady || syncInProgress.current) return;
    syncInProgress.current = true;

    try {
      // 1. Get layouts from both sources
      const localList = [...layouts];
      const sqliteList = await sqlite.refreshLayoutsList ? await sqlite.refreshLayoutsList() : [];
      // Note: sqlite.savedLayouts is also updated, but to be sure we can get it from the refresh
      const sqliteLayouts = sqlite.savedLayouts;

      const localMap = new Map(localList.map(l => [l.id, l]));
      const sqliteMap = new Map(sqliteLayouts.map(l => [l.id, l]));

      let changed = false;
      const updatedLocalList = [...localList];

      // 2. Identify and resolve differences
      // A. Layouts in local but not SQLite (or local is newer)
      for (const localLayout of localList) {
        const sqliteLayout = sqliteMap.get(localLayout.id);
        if (!sqliteLayout || localLayout.updatedAt > sqliteLayout.updatedAt) {
          // Write to SQLite
          await sqlite.saveLayout(
            localLayout.id,
            localLayout.title,
            localLayout.config,
            localLayout.sections,
            null // don't require preview blob for sync
          );
        }
      }

      // B. Layouts in SQLite but not local (or SQLite is newer)
      for (const sqliteLayout of sqliteLayouts) {
        const localLayout = localMap.get(sqliteLayout.id);
        if (!localLayout || sqliteLayout.updatedAt > localLayout.updatedAt) {
          // Load full layout details from SQLite
          const fullData = await sqlite.loadLayout(sqliteLayout.id);
          if (fullData && fullData.layout) {
            const { id, title, config, sections, updatedAt } = fullData.layout;
            const updatedEntry = { id, title, config, sections, updatedAt };

            if (!localLayout) {
              updatedLocalList.push(updatedEntry);
            } else {
              const idx = updatedLocalList.findIndex(l => l.id === id);
              if (idx !== -1) updatedLocalList[idx] = updatedEntry;
            }
            changed = true;
          }
        }
      }

      // 3. Save merged list back to state and localStorage
      if (changed) {
        updatedLocalList.sort((a, b) => b.updatedAt - a.updatedAt);
        localStorage.setItem('tp_saved_layouts', JSON.stringify(updatedLocalList));
        setLayouts(updatedLocalList);
      }
    } catch (err) {
      console.error('Error syncing SQLite and localStorage:', err);
    } finally {
      syncInProgress.current = false;
    }
  }, [sqlite.isDbReady, sqlite.savedLayouts, layouts]); // eslint-disable-line react-hooks/exhaustive-deps

  // Trigger sync on database ready
  useEffect(() => {
    if (sqlite.isDbReady) {
      syncDatabases();
    }
  }, [sqlite.isDbReady]); // eslint-disable-line react-hooks/exhaustive-deps

  // Save layout to both systems
  const saveLayout = useCallback(async (layoutId, title, config, sections, previewBlob = null) => {
    const updatedAt = Date.now();
    const newLayout = {
      id: layoutId,
      title,
      config,
      sections,
      updatedAt
    };

    // 1. Update state & localStorage (instant feedback)
    setLayouts(prev => {
      const idx = prev.findIndex(l => l.id === layoutId);
      let updated;
      if (idx !== -1) {
        updated = [...prev];
        updated[idx] = newLayout;
      } else {
        updated = [newLayout, ...prev];
      }
      updated.sort((a, b) => b.updatedAt - a.updatedAt);
      localStorage.setItem('tp_saved_layouts', JSON.stringify(updated));
      return updated;
    });

    // 2. Update SQLite (async)
    if (sqlite.isDbReady) {
      try {
        await sqlite.saveLayout(layoutId, title, config, sections, previewBlob);
      } catch (err) {
        console.error('Failed to save to SQLite database, using localStorage fallback:', err);
      }
    }
  }, [sqlite]);

  // Delete layout from both systems
  const deleteLayout = useCallback(async (layoutId) => {
    // 1. Update state & localStorage
    setLayouts(prev => {
      const updated = prev.filter(l => l.id !== layoutId);
      localStorage.setItem('tp_saved_layouts', JSON.stringify(updated));
      return updated;
    });

    // 2. Delete from SQLite
    if (sqlite.isDbReady) {
      try {
        await sqlite.deleteLayout(layoutId);
      } catch (err) {
        console.error('Failed to delete from SQLite database:', err);
      }
    }
  }, [sqlite]);

  // Load layout (sync from state, fallback to async SQLite load if needed)
  const loadLayout = useCallback(async (layoutId) => {
    // Try local state cache first
    const found = layouts.find(l => l.id === layoutId);
    if (found) {
      return { layout: found };
    }

    // Fallback to SQLite query
    if (sqlite.isDbReady) {
      return sqlite.loadLayout(layoutId);
    }

    return null;
  }, [layouts, sqlite]);

  return {
    isDbReady: sqlite.isDbReady,
    dbError: sqlite.dbError,
    savedLayouts: layouts, // unified array of full layouts
    saveLayout,
    loadLayout,
    deleteLayout,
    refreshLayoutsList: syncDatabases
  };
}
