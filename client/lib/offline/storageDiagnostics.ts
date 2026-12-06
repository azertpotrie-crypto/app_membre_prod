import { Capacitor } from "@capacitor/core";
import { Preferences } from "@capacitor/preferences";

/**
 * Self-test for every storage backend the app relies on to "remember"
 * things locally: the 60-day login session, the offline sync queue, the
 * saved anachid, etc.
 *
 * Why this exists: every report of "it doesn't persist" so far has come
 * with no useful console output, because the underlying browser API either
 * throws synchronously in a context that doesn't catch it, or (in some
 * WebKit/WebView edge cases) just hangs forever without ever firing
 * onsuccess/onerror. Both look identical from the outside: "nothing
 * happens". This runs a real write+read+cleanup against each backend with
 * a hard timeout, so every outcome is visible on screen instead of relying
 * on devtools access.
 */
export interface StorageProbeResult {
  name: string;
  available: boolean;
  detail: string;
}

const TIMEOUT_MS = 2500;

function withTimeout<T>(promise: Promise<T>, label: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(`${label}: délai dépassé (${TIMEOUT_MS}ms) — l'appel n'a jamais répondu`)), TIMEOUT_MS),
    ),
  ]);
}

async function probeLocalStorage(): Promise<StorageProbeResult> {
  const key = "__shm_storage_probe__";
  try {
    localStorage.setItem(key, "1");
    const readBack = localStorage.getItem(key);
    localStorage.removeItem(key);
    if (readBack !== "1") {
      return { name: "localStorage", available: false, detail: "Écriture acceptée mais relecture incorrecte (quota/partitionnement navigateur)." };
    }
    return { name: "localStorage", available: true, detail: "Lecture/écriture OK." };
  } catch (err) {
    return { name: "localStorage", available: false, detail: `Bloqué par le navigateur : ${err instanceof Error ? err.message : String(err)}` };
  }
}

async function probeIndexedDb(): Promise<StorageProbeResult> {
  if (typeof indexedDB === "undefined") {
    return { name: "IndexedDB", available: false, detail: "indexedDB est undefined dans cet environnement." };
  }
  const dbName = "__shm_storage_probe_db__";
  const run = new Promise<StorageProbeResult>((resolve) => {
    try {
      const request = indexedDB.open(dbName, 1);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains("probe")) {
          request.result.createObjectStore("probe");
        }
      };
      request.onerror = () => resolve({ name: "IndexedDB", available: false, detail: `onerror : ${request.error?.message || "inconnue"}` });
      request.onblocked = () => resolve({ name: "IndexedDB", available: false, detail: "onblocked (un autre onglet bloque la mise à jour)." });
      request.onsuccess = () => {
        try {
          const db = request.result;
          const tx = db.transaction("probe", "readwrite");
          tx.objectStore("probe").put("1", "k");
          tx.oncomplete = () => {
            db.close();
            indexedDB.deleteDatabase(dbName);
            resolve({ name: "IndexedDB", available: true, detail: "Lecture/écriture OK." });
          };
          tx.onerror = () => {
            db.close();
            resolve({ name: "IndexedDB", available: false, detail: `Transaction en erreur : ${tx.error?.message || "inconnue"}` });
          };
          tx.onabort = () => {
            db.close();
            resolve({ name: "IndexedDB", available: false, detail: "Transaction annulée (onabort)." });
          };
        } catch (syncErr) {
          // db.transaction(...) can throw SYNCHRONOUSLY (e.g. object store
          // missing from an earlier botched version) -- this is exactly
          // the kind of failure that produced no console output before.
          resolve({ name: "IndexedDB", available: false, detail: `Exception synchrone : ${syncErr instanceof Error ? syncErr.message : String(syncErr)}` });
        }
      };
    } catch (syncOpenErr) {
      // indexedDB.open(...) itself can throw synchronously (SecurityError)
      // in a sandboxed iframe without allow-same-origin, or storage
      // blocked entirely by the browser/WebView.
      resolve({ name: "IndexedDB", available: false, detail: `indexedDB.open a levé une exception : ${syncOpenErr instanceof Error ? syncOpenErr.message : String(syncOpenErr)}` });
    }
  });

  try {
    return await withTimeout(run, "IndexedDB");
  } catch (err) {
    return { name: "IndexedDB", available: false, detail: err instanceof Error ? err.message : String(err) };
  }
}

async function probeCapacitorPreferences(): Promise<StorageProbeResult> {
  if (!Capacitor.isNativePlatform()) {
    return { name: "Capacitor Preferences", available: true, detail: "Non applicable (build web, pas natif)." };
  }
  const key = "__shm_storage_probe__";
  try {
    await withTimeout(Preferences.set({ key, value: "1" }), "Preferences.set");
    const result = await withTimeout(Preferences.get({ key }), "Preferences.get");
    await Preferences.remove({ key });
    if (result.value !== "1") {
      return { name: "Capacitor Preferences", available: false, detail: "Écriture acceptée mais relecture incorrecte." };
    }
    return { name: "Capacitor Preferences", available: true, detail: "Lecture/écriture OK." };
  } catch (err) {
    // The most likely real-world cause on native: the plugin was added to
    // package.json but the native Android/iOS project was never resynced
    // (`npm run cap:sync` / `npx cap sync`) and rebuilt, so the JS side
    // calls a plugin method the installed native shell doesn't implement.
    return {
      name: "Capacitor Preferences",
      available: false,
      detail: `Échec : ${err instanceof Error ? err.message : String(err)} (vérifier que l'app installée a bien été reconstruite après "npx cap sync" depuis l'ajout de @capacitor/preferences).`,
    };
  }
}

export async function runStorageDiagnostics(): Promise<StorageProbeResult[]> {
  const results = await Promise.all([probeLocalStorage(), probeIndexedDb(), probeCapacitorPreferences()]);
  return results;
}
