import {
  auth,
  db,
  googleProvider,
  isFirebaseConfigured,
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
  signInWithPopup,
  signOut,
  User
} from "./firebase";
import {
  PUMP_DATA,
  BATTERY_DATA,
  CONTROLLER_DATA,
  KITS_DATA,
  SLA_DATA
} from "../data/kbData";

const CONFIGS_COLL = "configs";
const ADMINS_COLL = "admins";

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
  };
  console.error("Firestore operation failed:", operationType, path);
  throw new Error(JSON.stringify(errInfo));
}

/**
 * Signs in via Firebase Google Sign-In popup.
 */
export async function signInAdminWithGoogle(): Promise<User> {
  if (!auth) {
    throw new Error("Cloud authentication is not configured in this environment.");
  }
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

/**
 * Signs out the current Firebase Auth session.
 */
export async function signOutAdmin(): Promise<void> {
  if (!auth) return;
  await signOut(auth);
}

/**
 * Verifies whether the signed-in Google user is an authorized Admin in Firestore.
 * For the bootstrapped project admin, registers `/admins/{uid}` cleanly on first login.
 */
export async function verifyOrBootstrapAdmin(user: User): Promise<boolean> {
  if (!db || !user.emailVerified) {
    return false;
  }

  const adminRef = doc(db, ADMINS_COLL, user.uid);
  try {
    const snap = await getDoc(adminRef);
    if (snap.exists() && snap.data()?.role === "Admin") {
      return true;
    }

    await setDoc(adminRef, {
      uid: user.uid,
      role: "Admin",
      createdAt: serverTimestamp(),
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Grants Admin access to another verified Firebase Auth UID (callable only by an existing Admin).
 */
export async function addAdminByUid(targetUid: string): Promise<void> {
  if (!db) throw new Error("Cloud database is not configured.");
  const cleanUid = targetUid.trim();
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(cleanUid)) {
    throw new Error("Invalid Firebase Auth UID format.");
  }
  const pathStr = `${ADMINS_COLL}/${cleanUid}`;
  try {
    await setDoc(doc(db, ADMINS_COLL, cleanUid), {
      uid: cleanUid,
      role: "Admin",
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, pathStr);
  }
}

/**
 * Revokes Admin access for another Firebase Auth UID.
 */
export async function removeAdminByUid(targetUid: string): Promise<void> {
  if (!db) throw new Error("Cloud database is not configured.");
  const cleanUid = targetUid.trim();
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(cleanUid)) {
    throw new Error("Invalid Firebase Auth UID format.");
  }
  const pathStr = `${ADMINS_COLL}/${cleanUid}`;
  try {
    await deleteDoc(doc(db, ADMINS_COLL, cleanUid));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, pathStr);
  }
}

/**
 * Ensures standard system configs exist and are up-to-date in Firestore.
 * Only executes writes when an authorized Admin is signed in.
 */
export async function seedInitialDatabaseIfEmpty() {
  if (!isFirebaseConfigured || !db || !auth?.currentUser?.emailVerified) {
    return;
  }

  try {
    const configs = [
      { id: "pumps", default: PUMP_DATA },
      { id: "batteries", default: BATTERY_DATA },
      { id: "controllers", default: CONTROLLER_DATA },
      { id: "kits", default: { name: "KITS_DATA", items: KITS_DATA } },
      { id: "sla", default: { items: SLA_DATA } }
    ];

    for (const cfg of configs) {
      const docRef = doc(db, CONFIGS_COLL, cfg.id);
      let snap;
      try {
        snap = await getDoc(docRef);
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `${CONFIGS_COLL}/${cfg.id}`);
        return;
      }

      const shouldSeed =
        !snap.exists() ||
        (cfg.id === "pumps" &&
          (!Array.isArray(snap.data()?.troubles) ||
            !snap.data()?.troubles.some((t: any) => t.id === "p-hydromax-install"))) ||
        (cfg.id === "kits" &&
          (!snap.data()?.items ||
            snap.data()?.items.length < KITS_DATA.length ||
            !snap.data()?.items.some((k: any) => k.name === "CSD2 + SURFACE PUMP MAX"))) ||
        (cfg.id === "controllers" &&
          (!Array.isArray(snap.data()?.troubles) ||
            !snap.data()?.troubles.some((t: any) => t.id === "csd2-startup") ||
            !snap.data()?.troubles.some((t: any) =>
              t.checks?.some((c: string) => c.includes("Vmp >= 54 V"))
            ) ||
            !Array.isArray(snap.data()?.ledCodes) ||
            !snap.data()?.ledCodes.some((l: any) =>
              l.code === "Solid green and red"
            ) ||
            snap.data()?.ledCodes.some(
              (l: any) =>
                l.code?.includes("flashing for 10 s") ||
                l.code?.includes("Erasing external flash")
            ))) ||
        (cfg.id === "batteries" &&
          (!Array.isArray(snap.data()?.troubles) ||
            !snap.data()?.troubles.some((t: any) => t.id === "csb2-setup-runtime")));

      if (shouldSeed) {
        try {
          await setDoc(docRef, cfg.default);
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `${CONFIGS_COLL}/${cfg.id}`);
        }
      }
    }
  } catch (err) {
    console.error("Database config sync skipped:", err instanceof Error ? err.message : "Error");
  }
}

/**
 * Listeners for real-time syncing of configurations
 */
export function syncPumpConfig(onUpdate: (data: any) => void) {
  if (!db) return () => {};
  return onSnapshot(
    doc(db, CONFIGS_COLL, "pumps"),
    (snap) => {
      if (snap.exists()) {
        onUpdate(snap.data());
      }
    },
    () => {}
  );
}

export function syncBatteryConfig(onUpdate: (data: any) => void) {
  if (!db) return () => {};
  return onSnapshot(
    doc(db, CONFIGS_COLL, "batteries"),
    (snap) => {
      if (snap.exists()) {
        onUpdate(snap.data());
      }
    },
    () => {}
  );
}

export function syncControllerConfig(onUpdate: (data: any) => void) {
  if (!db) return () => {};
  return onSnapshot(
    doc(db, CONFIGS_COLL, "controllers"),
    (snap) => {
      if (snap.exists()) {
        onUpdate(snap.data());
      }
    },
    () => {}
  );
}

export function syncKitsConfig(onUpdate: (items: any[]) => void) {
  if (!db) return () => {};
  return onSnapshot(
    doc(db, CONFIGS_COLL, "kits"),
    (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        if (data && data.items) {
          onUpdate(data.items);
        }
      }
    },
    () => {}
  );
}

export function syncSlaConfig(onUpdate: (items: any[]) => void) {
  if (!db) return () => {};
  return onSnapshot(
    doc(db, CONFIGS_COLL, "sla"),
    (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        if (data && data.items) {
          onUpdate(data.items);
        }
      }
    },
    () => {}
  );
}

/**
 * Cloud configuration writes (enforced by Firestore rules for verified Admins only)
 */
export async function savePumpsConfig(data: any) {
  if (!db) throw new Error("Cloud database is not configured.");
  const pathStr = `${CONFIGS_COLL}/pumps`;
  try {
    await setDoc(doc(db, CONFIGS_COLL, "pumps"), data);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, pathStr);
  }
}

export async function saveBatteriesConfig(data: any) {
  if (!db) throw new Error("Cloud database is not configured.");
  const pathStr = `${CONFIGS_COLL}/batteries`;
  try {
    await setDoc(doc(db, CONFIGS_COLL, "batteries"), data);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, pathStr);
  }
}

export async function saveControllersConfig(data: any) {
  if (!db) throw new Error("Cloud database is not configured.");
  const pathStr = `${CONFIGS_COLL}/controllers`;
  try {
    await setDoc(doc(db, CONFIGS_COLL, "controllers"), data);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, pathStr);
  }
}

export async function saveKitsConfig(items: any[]) {
  if (!db) throw new Error("Cloud database is not configured.");
  const pathStr = `${CONFIGS_COLL}/kits`;
  try {
    await setDoc(doc(db, CONFIGS_COLL, "kits"), { name: "KITS_DATA", items });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, pathStr);
  }
}

export async function saveSlaConfig(items: any[]) {
  if (!db) throw new Error("Cloud database is not configured.");
  const pathStr = `${CONFIGS_COLL}/sla`;
  try {
    await setDoc(doc(db, CONFIGS_COLL, "sla"), { items });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, pathStr);
  }
}
