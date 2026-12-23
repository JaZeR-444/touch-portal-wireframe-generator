import { useEffect, useRef, useState } from 'react';

export function useSqlite() {
  const [isDbReady, setIsDbReady] = useState(false);
  const [dbError, setDbError] = useState(null);
  const [savedLayouts, setSavedLayouts] = useState([]);
  const workerRef = useRef(null);
  const pendingRequests = useRef(new Map());

  // 1. Initialize lists from the database
  const refreshLayoutsList = async () => {
    try {
      const list = await sendQuery('LIST_LAYOUTS');
      setSavedLayouts(list);
    } catch (err) {
      console.error('Failed to list layouts from SQLite:', err);
    }
  };

  useEffect(() => {
    // 2. Setup the Web Worker using Vite's URL asset loading for Workers
    // SQLite Wasm is loaded in standard worker contexts
    let worker;
    try {
      worker = new Worker(
        new URL('./sqlite-worker.js', import.meta.url),
        { type: 'module' }
      );
      workerRef.current = worker;
    } catch (err) {
      setDbError(`Worker creation failed: ${err.message}`);
      return;
    }

    // 3. Handle messages from Worker
    worker.onmessage = (e) => {
      const { type, messageId, payload, message } = e.data;

      if (type === 'READY') {
        setIsDbReady(true);
        // Refresh the list immediately once the DB is ready
        sendQuery('LIST_LAYOUTS', null, worker)
          .then((list) => setSavedLayouts(list))
          .catch((err) => console.error(err));
      } else if (type === 'ERROR' && !messageId) {
        setDbError(message);
      } else if (messageId) {
        const promiseCallbacks = pendingRequests.current.get(messageId);
        if (promiseCallbacks) {
          const { resolve, reject } = promiseCallbacks;
          pendingRequests.current.delete(messageId);

          if (type === 'SUCCESS') {
            resolve(payload);
          } else {
            reject(new Error(message));
          }
        }
      }
    };

    return () => {
      if (worker) {
        worker.terminate();
      }
    };
  }, []);

  const sendQuery = (type, payload = null, customWorker = null) => {
    return new Promise((resolve, reject) => {
      const worker = customWorker || workerRef.current;
      if (!worker) {
        reject(new Error('SQLite Worker is not instantiated.'));
        return;
      }

      const messageId = Math.random().toString(36).substring(2, 11);

      const timer = setTimeout(() => {
        if (pendingRequests.current.has(messageId)) {
          pendingRequests.current.delete(messageId);
          reject(new Error(`SQLite query timed out: ${type}`));
        }
      }, 10_000);

      pendingRequests.current.set(messageId, {
        resolve: (val) => { clearTimeout(timer); resolve(val); },
        reject:  (err) => { clearTimeout(timer); reject(err); },
      });

      worker.postMessage({ type, payload, messageId });
    });
  };

  // 4. Exposed DB Interface functions
  const saveLayout = async (layoutId, title, config, sections, fileBlob = null) => {
    let arrayBuffer = null;
    if (fileBlob) {
      arrayBuffer = await fileBlob.arrayBuffer();
    }

    const result = await sendQuery('SAVE_LAYOUT', {
      layoutId,
      title,
      config,
      sections,
      fileBlob: arrayBuffer,
      mimeType: fileBlob ? fileBlob.type : null
    });

    // Refresh list of layouts after save
    await refreshLayoutsList();
    return result;
  };

  const loadLayout = async (layoutId) => {
    return sendQuery('LOAD_LAYOUT', { layoutId });
  };

  const deleteLayout = async (layoutId) => {
    const result = await sendQuery('DELETE_LAYOUT', { layoutId });
    await refreshLayoutsList();
    return result;
  };

  return {
    isDbReady,
    dbError,
    savedLayouts,
    saveLayout,
    loadLayout,
    deleteLayout,
    refreshLayoutsList
  };
}
