import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, User, signOut } from "firebase/auth";
import { app } from "./firebase";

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
    let category = currentCategory;

    if (row.length >= 4) {
      // Structure: [Category, Code, Description, Price]
      // We can detect if firstCell doesn't look like an item code but second cell does.
      const isFirstCellCode = /^[A-Z0-9_-]{3,25}$/i.test(firstCell);
      const isSecondCellCode = /^[A-Z0-9_-]{3,25}$/i.test(secondCell);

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
    });

    currentCategory = category;
  }

  return Object.entries(categoriesMap).map(([name, items]) => ({
    name,
    items,
  }));
}

// SunCulture typical fallback Extra Items Data (if not connected or spreadsheet fails to fetch)
export const FALLBACK_EXTRA_ITEMS = [
  {
    name: "Drip Irrigation",
    items: [
      { productCode: "DD-C-16", description: "Drip to Drip - Connector - 16mm - 10 Pieces Pack", price: "KES 150" },
      { productCode: "DT-30-16-1000", description: "Drip Tape - 30cm - 16mm - 1000M Large Roll", price: "KES 8,500" },
      { productCode: "DT-SC-16", description: "Drip Start Connector - 16mm with Rubber - 10 Pieces", price: "KES 200" },
      { productCode: "DT-EC-16", description: "Drip End Cap - 16mm - 10 Pieces Pack", price: "KES 120" },
      { productCode: "DT-JOIN-16", description: "Drip Tape Joiner - 16mm Pack of 10", price: "KES 180" }
    ]
  },
  {
    name: "Pipes & Fittings",
    items: [
      { productCode: "HDPE-10-25-50", description: "HDPE Pipe - PN10 - 25mm Class B - 50 Meters", price: "KES 4,500" },
      { productCode: "HDPE-10-25-100", description: "HDPE Pipe - PN10 - 25mm Class B - 100 Meters", price: "KES 9,000" },
      { productCode: "HDPE-10-40-50", description: "HDPE Pipe - PN10 - 40mm Class B - 50 Meters", price: "KES 6,200" },
      { productCode: "PPR-25-ELBOW", description: "PPR Elbow - 25mm Heavy Duty Coupling", price: "KES 85" },
      { productCode: "PPR-25-VALVE", description: "PPR Ball Valve - 25mm Premium Brass-Threaded", price: "KES 450" },
      { productCode: "HDPE-COUP-25", description: "HDPE Equal Coupling - 25mm Joint", price: "KES 195" }
    ]
  },
  {
    name: "Sprinkler Systems",
    items: [
      { productCode: "SP-IMP-05", description: "Impact Sprinkler - 1/2 Inch Brass Nozzle 360° Rotator", price: "KES 850" },
      { productCode: "SP-STAND-12", description: "Sprinkler Stand - 1/2 Inch Galvanized Steel Tripod", price: "KES 1,200" },
      { productCode: "SP-PL-05", description: "Plastic Micro Sprinkler Peg with 5M Micro Tube Set", price: "KES 250" },
      { productCode: "SP-RAIN-GUN", description: "SunCulture Rain Gun Sprinkler - High Pressure", price: "KES 6,800" }
    ]
  },
  {
    name: "Electrical & Solar Acc.",
    items: [
      { productCode: "EC-3-2.5-50", description: "Solar Pump Electric Cable - 50M - 3 Core - 2.5mm^2", price: "KES 5,500" },
      { productCode: "EC-2-0.5-50", description: "Float/Dry Run Probe Cable - 2 Core - 0.5mm^2 - 50M", price: "KES 1,800" },
      { productCode: "MC4-M/F-EC-2.5-5", description: "MC4 Extension Cable Male/Female Pair (5 Meters)", price: "KES 600" },
      { productCode: "FUSE-CSB-40A", description: "Automotive MIDI High-Current Inline Fuse - 40A", price: "KES 350" }
    ]
  },
  {
    name: "Tools & Safety",
    items: [
      { productCode: "TOOL-DMM-01", description: "Digital Multimeter - Phase Resistance & Voltage Tester", price: "KES 2,400" },
      { productCode: "TOOL-TAPE-02", description: "Waterproof self-amalgamating vulcanized rubber tape", price: "KES 450" },
      { productCode: "TOOL-GLOVE-01", description: "Heavy Leather Safety Rigging Work Gloves", price: "KES 300" },
      { productCode: "TOOL-HACKSAW", description: "Hacksaw Frame with 12 Inch Bi-Metal Blade", price: "KES 650" }
    ]
  }
];
