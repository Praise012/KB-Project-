import {
  auth,
  db,
  doc,
  getDoc,
  setDoc,
  collection,
  getDocs,
  deleteDoc,
  updateDoc,
  onSnapshot
} from "./firebase";
import { 
  PUMP_DATA, 
  BATTERY_DATA, 
  CONTROLLER_DATA, 
  KITS_DATA, 
  SLA_DATA 
} from "../data/kbData";
import { UserCredential } from "../types";

// Dynamic Collections
const CONFIGS_COLL = "configs";
const USERS_COLL = "users";

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

/**
 * Handles Firestore error mapping per the firebase-integration skill.
 */
function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo: auth.currentUser?.providerData?.map((provider) => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error Info: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

/**
 * Ensures standard system configs and the default administrator account exist in Firestore.
 * If missing, they are seeded instantly using default values.
 */
export async function seedInitialDatabaseIfEmpty() {
  try {
    // 1. Seed Configs (if missing)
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
        (cfg.id === "kits" &&
          (!snap.data()?.items ||
            snap.data()?.items.length < KITS_DATA.length ||
            !snap.data()?.items.some((k: any) => k.name === "CSD2 + SURFACE PUMP MAX"))) ||
        (cfg.id === "controllers" &&
          (!Array.isArray(snap.data()?.troubles) ||
            !snap.data()?.troubles.some((t: any) => t.id === "csd2-startup"))) ||
        (cfg.id === "batteries" &&
          (!Array.isArray(snap.data()?.troubles) ||
            !snap.data()?.troubles.some((t: any) => t.id === "csb2-setup-runtime")));

      if (shouldSeed) {
        try {
          await setDoc(docRef, cfg.default);
          console.log(`Seeded or updated default config for: ${cfg.id}`);
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `${CONFIGS_COLL}/${cfg.id}`);
        }
      }
    }

    // 2. Seed Default User (if users list is empty)
    const usersCollRef = collection(db, USERS_COLL);
    let usersSnap;
    try {
      usersSnap = await getDocs(usersCollRef);
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, USERS_COLL);
      return;
    }

    if (usersSnap.empty) {
      const defaultUser: UserCredential = {
        id: "admin",
        username: "admin",
        password: "sunculture",
        name: "Lead Field Engineer",
        role: "Manager",
        createdAt: new Date().toISOString()
      };
      try {
        await setDoc(doc(db, USERS_COLL, "admin"), defaultUser);
        console.log("Seeded default administrator login: admin / sunculture");
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `${USERS_COLL}/admin`);
      }
    }
  } catch (err) {
    console.error("Database pre-seeding failed:", err);
  }
}

/**
 * Listeners for real-time syncing of configurations
 */
export function syncPumpConfig(onUpdate: (data: any) => void) {
  const pathStr = `${CONFIGS_COLL}/pumps`;
  return onSnapshot(
    doc(db, CONFIGS_COLL, "pumps"), 
    (snap) => {
      if (snap.exists()) {
        onUpdate(snap.data());
      }
    },
    (err) => {
      handleFirestoreError(err, OperationType.GET, pathStr);
    }
  );
}

export function syncBatteryConfig(onUpdate: (data: any) => void) {
  const pathStr = `${CONFIGS_COLL}/batteries`;
  return onSnapshot(
    doc(db, CONFIGS_COLL, "batteries"), 
    (snap) => {
      if (snap.exists()) {
        onUpdate(snap.data());
      }
    },
    (err) => {
      handleFirestoreError(err, OperationType.GET, pathStr);
    }
  );
}

export function syncControllerConfig(onUpdate: (data: any) => void) {
  const pathStr = `${CONFIGS_COLL}/controllers`;
  return onSnapshot(
    doc(db, CONFIGS_COLL, "controllers"), 
    (snap) => {
      if (snap.exists()) {
        onUpdate(snap.data());
      }
    },
    (err) => {
      handleFirestoreError(err, OperationType.GET, pathStr);
    }
  );
}

export function syncKitsConfig(onUpdate: (items: any[]) => void) {
  const pathStr = `${CONFIGS_COLL}/kits`;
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
    (err) => {
      handleFirestoreError(err, OperationType.GET, pathStr);
    }
  );
}

export function syncSlaConfig(onUpdate: (items: any[]) => void) {
  const pathStr = `${CONFIGS_COLL}/sla`;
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
    (err) => {
      handleFirestoreError(err, OperationType.GET, pathStr);
    }
  );
}

/**
 * Universal updates to Cloud configs
 */
export async function savePumpsConfig(data: any) {
  const pathStr = `${CONFIGS_COLL}/pumps`;
  try {
    const docRef = doc(db, CONFIGS_COLL, "pumps");
    await setDoc(docRef, data);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, pathStr);
  }
}

export async function saveBatteriesConfig(data: any) {
  const pathStr = `${CONFIGS_COLL}/batteries`;
  try {
    const docRef = doc(db, CONFIGS_COLL, "batteries");
    await setDoc(docRef, data);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, pathStr);
  }
}

export async function saveControllersConfig(data: any) {
  const pathStr = `${CONFIGS_COLL}/controllers`;
  try {
    const docRef = doc(db, CONFIGS_COLL, "controllers");
    await setDoc(docRef, data);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, pathStr);
  }
}

export async function saveKitsConfig(items: any[]) {
  const pathStr = `${CONFIGS_COLL}/kits`;
  try {
    const docRef = doc(db, CONFIGS_COLL, "kits");
    await setDoc(docRef, { name: "KITS_DATA", items });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, pathStr);
  }
}

export async function saveSlaConfig(items: any[]) {
  const pathStr = `${CONFIGS_COLL}/sla`;
  try {
    const docRef = doc(db, CONFIGS_COLL, "sla");
    await setDoc(docRef, { items });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, pathStr);
  }
}

/**
 * Real-time active logins listener
 */
export function syncUsersList(onUpdate: (users: UserCredential[]) => void) {
  const usersCollRef = collection(db, USERS_COLL);
  return onSnapshot(
    usersCollRef, 
    (snap) => {
      const list: UserCredential[] = [];
      snap.forEach((docSnap) => {
        list.push(docSnap.data() as UserCredential);
      });
      // Sort alphabetically by name
      list.sort((a, b) => a.name.localeCompare(b.name));
      onUpdate(list);
    },
    (err) => {
      handleFirestoreError(err, OperationType.GET, USERS_COLL);
    }
  );
}

/**
 * Add a new user login to database
 * Enforces username lowercase and doc-ID uniqueness
 */
export async function addUserCredential(user: Omit<UserCredential, "id">) {
  const cleanUsername = user.username.trim().toLowerCase();
  if (!cleanUsername) {
    throw new Error("Username cannot be empty");
  }

  const docRef = doc(db, USERS_COLL, cleanUsername);
  let snap;
  try {
    snap = await getDoc(docRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `${USERS_COLL}/${cleanUsername}`);
    return;
  }

  if (snap.exists()) {
    throw new Error(`Username '${cleanUsername}' is already taken`);
  }

  const newUser: UserCredential = {
    id: cleanUsername,
    username: cleanUsername,
    password: user.password,
    name: user.name.trim(),
    role: user.role,
    createdAt: new Date().toISOString()
  };

  try {
    await setDoc(docRef, newUser);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${USERS_COLL}/${cleanUsername}`);
  }
}

/**
 * Removes a specific login
 */
export async function deleteUserCredential(userId: string) {
  const docRef = doc(db, USERS_COLL, userId);
  try {
    await deleteDoc(docRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${USERS_COLL}/${userId}`);
  }
}

/**
 * Updates an existing login's fields
 */
export async function updateUserCredential(userId: string, updates: Partial<UserCredential>) {
  const docRef = doc(db, USERS_COLL, userId);
  try {
    await updateDoc(docRef, updates);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${USERS_COLL}/${userId}`);
  }
}
