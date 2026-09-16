import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, User, signOut } from "firebase/auth";
import { app } from "./firebase";
import { SPARE_PARTS_EXTRA_ITEMS } from "../data/sparePartsData";

export const auth = getAuth(app);

const provider = new GoogleAuthProvider();
// Request Sheets read-only scope
provider.addScope("https://www.googleapis.com/auth/spreadsheets.readonly");

// Keep OAuth access token in-memory only (never store in localStorage)
let cachedAccessToken: string | null = null;
let isSigningIn = false;

// Initialize auth state listener
export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

// Start Google sign-in popup flow
export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error("Failed to get access token from Google Auth");
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: any) {
    console.error("Sign in error:", error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

// Retrieve current cached token
export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

// Handle logout
export const googleSignOut = async () => {
  await signOut(auth);
  cachedAccessToken = null;
};

// Fetches spreadsheet details and parses values for the gid = 530220330
export async function fetchSpreadsheetData(accessToken: string): Promise<any[]> {
  const spreadsheetId = "1G2EeZIn4uo5sZlED26tp3UrImTaI84msYKy_LrcFuLQ";
  
  // 1. Fetch metadata to find sheet title for gid 530220330
  const metaUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}?fields=sheets.properties`;
  const metaRes = await fetch(metaUrl, {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  
  if (!metaRes.ok) {
    throw new Error(`Failed to fetch spreadsheet metadata: ${metaRes.statusText}`);
  }
  
  const metaData = await metaRes.json();
  const sheets = metaData.sheets || [];
  
  // Find matching sheetId = 530220330
  const targetSheet = sheets.find((s: any) => s.properties.sheetId === 530220330) || sheets[0];
  const sheetTitle = targetSheet ? targetSheet.properties.title : "Sheet1";
  
  // 2. Fetch the values of the sheet
  const valuesUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(sheetTitle)}!A1:E500`;
  const valuesRes = await fetch(valuesUrl, {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  
  if (!valuesRes.ok) {
    throw new Error(`Failed to fetch spreadsheet values: ${valuesRes.statusText}`);
  }
  
  const valuesData = await valuesRes.json();
  const rows = valuesData.values || [];
  
  return parseSpreadsheetRows(rows);
}

// Adaptive parser for different spreadsheet structures
function parseSpreadsheetRows(rows: string[][]): any[] {
  if (!rows || rows.length === 0) return [];

  const categoriesMap: { [key: string]: any[] } = {};
  let currentCategory = "General Accessories";

  // Check if first row contains column headers
  let startIndex = 0;
  if (
    rows[0] &&
    rows[0].some(
      (cell) =>
        typeof cell === "string" &&
        (cell.toLowerCase().includes("product") ||
          cell.toLowerCase().includes("code") ||
          cell.toLowerCase().includes("description") ||
          cell.toLowerCase().includes("price"))
    )
  ) {
    startIndex = 1;
  }

  for (let i = startIndex; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length === 0) continue;

    // Remove trailing empty cells or whitespaces
    const cleanRow = row.map((c) => (c || "").trim()).filter(Boolean);
    if (cleanRow.length === 0) continue;

    const firstCell = row[0] ? row[0].trim() : "";
    const secondCell = row[1] ? row[1].trim() : "";
    const thirdCell = row[2] ? row[2].trim() : "";
    const fourthCell = row[3] ? row[3].trim() : "";

    // Case 1: Separate row is a category header separator
    // E.g. a single long text like "Pipes & Fittings", with no dashes/numbers and no other columns filled
    if (cleanRow.length === 1 && firstCell && !firstCell.includes("-") && firstCell.length > 3) {
      currentCategory = firstCell;
      continue;
    }

    let itemCode = "";
    let description = "";
    let price = "";
    let unitPrice = "";
    let vatAmt = "";
    let transportCost = "";
    let category = currentCategory;

    // Skip spreadsheet table header rows
    if (firstCell.toLowerCase().includes("category") || firstCell.toLowerCase().includes("product") || secondCell.toLowerCase().includes("item code")) {
      continue;
    }

    if (row.length >= 7 && (row[3]?.trim().toUpperCase() === "KES" || cleanRow.some(c => c.toUpperCase() === "KES"))) {
      // Format matching SunCulture Pricing Sheet:
      // [Product Category, Item Code, Item Name, Currency, UNIT PRICE, VAT AMT, Total Amount, Charge Transport Cost?]
      category = firstCell || currentCategory;
      itemCode = secondCell;
      description = thirdCell;
      unitPrice = row[4] ? row[4].trim() : "";
      vatAmt = row[5] ? row[5].trim() : "";
      const rawTotal = row[6] ? row[6].trim().replace(/^KES\s*/i, "") : "";
      price = rawTotal ? `KES ${rawTotal}` : "Contact Sales";
      transportCost = row[7] ? row[7].trim() : "";
    } else if (row.length >= 4) {
      // Structure: [Category, Code, Description, Price]
      // We can detect if firstCell doesn't look like an item code but second cell does.
      const isFirstCellCode = /^[A-Z0-9_-]{3,35}$/i.test(firstCell);
      const isSecondCellCode = /^[A-Z0-9_-]{3,35}$/i.test(secondCell);

      if (!isFirstCellCode && isSecondCellCode) {
        category = firstCell || currentCategory;
        itemCode = secondCell;
        description = thirdCell;
        price = fourthCell;
      } else {
        itemCode = firstCell;
        description = secondCell;
        price = thirdCell;
        if (fourthCell && !isNaN(Number(fourthCell.replace(/[^0-9.]/g, "")))) {
          price = fourthCell;
        }
      }
    } else if (row.length === 3) {
      // Structure: [Code, Description, Price]
      itemCode = firstCell;
      description = secondCell;
      price = thirdCell;
    } else if (row.length === 2) {
      // Structure: [Description, Price]
      description = firstCell;
      price = secondCell;
    } else {
      continue;
    }

    if (!itemCode && !description) continue;

    if (!categoriesMap[category]) {
      categoriesMap[category] = [];
    }

    categoriesMap[category].push({
      productCode: itemCode || "N/A",
      description: description,
      price: price || "Contact Sales",
      unitPrice: unitPrice || undefined,
      vatAmt: vatAmt || undefined,
      transportCost: transportCost || undefined,
    });

    currentCategory = category;
  }

  return Object.entries(categoriesMap).map(([name, items]) => ({
    name,
    items,
  }));
}

// SunCulture official fallback Extra Items Data (Spare Parts, Irrigation, High Value, Refurb)
export const FALLBACK_EXTRA_ITEMS = SPARE_PARTS_EXTRA_ITEMS;
