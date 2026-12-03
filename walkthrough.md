# Security Summary

**Reviewed Files**: 14
**Issues Resolved**: 7

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Open Database Writes & Plaintext Passwords | `firestore.rules` | 45–62 | `/configs` allowed unauthenticated writes and `/users` allowed anyone to read, create, overwrite, or delete accounts with plaintext passwords. | Critical | Fixed | Restricted `/configs` writes and `/admins` access to verified Firebase Auth administrators, blocked `list` on `/configs`, enforced type/size limits, and explicitly denied all reads/writes on `/users`. |
| Hardcoded Admin Password | `src/lib/dbService.ts` | 145–158 | Seeded a default `admin` account with a hardcoded plaintext password (`sunculture`) directly from client code. | Critical | Fixed | Removed the plaintext `users` collection and seeding logic; replaced with verified Firebase Google Sign-In and UID-based `/admins` records. |
| Hardcoded Access PIN & Console Links | `src/components/AdminPanel.tsx` | 435, 1524–1547 | Contained a hardcoded 6-digit PIN (`006258`), client-side password matching, `localStorage` credential storage, and direct links to the Firebase project & database console. | Critical | Fixed | Replaced with Firebase Google Sign-In (`signInWithPopup`) verified by Firestore rules, kept session state in memory only, and removed all database console URLs. |
| Hardcoded Internal Spreadsheet ID | `src/lib/googleAuth.ts` | 65 | Unused helper exposed an internal Google Spreadsheet ID in public source code. | Medium | Fixed | Deleted the unused `src/lib/googleAuth.ts` file. |
| Unauthenticated AI Proxy Endpoint | `server.ts` | 94–207 | `POST /api/gemini/generate` allowed unauthenticated callers to invoke Gemini using the server's `GEMINI_API_KEY`, used a mock key fallback, and returned raw error messages. | High | Fixed | Removed the mock key fallback, gated the route behind explicit `ENABLE_AI_COPILOT` and `AI_PROXY_TOKEN` server env checks, validated prompt types/lengths, and added security headers. |
| Publicly Exposed Screenshots & Metadata | `public/assets/aistudio`, `.aistudio` | — | Unused screenshots were stored in static `public/` and `.aistudio/` folders, risking exposure in public hosting and repositories. | Medium | Fixed | Removed all screenshot image files, renamed folders to `public/assets/resources` and `.resources`, and added ignore rules in `.gitignore` and `public/assets/resources/.gitignore`. |
| Public Repo Config Tracking | `.gitignore`, `firebase-applet-config.example.json` | — | Live Firebase project/database config file could be committed to a public repository. | Medium | Fixed | Added `firebase-applet-config.json`, `.resources/`, `.aistudio/`, and screenshot extensions to `.gitignore`, and added a sanitized `firebase-applet-config.example.json` template. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| API Keys & Secrets | `server.ts`, `.env.example` | `GEMINI_API_KEY` is read strictly from server-side `process.env` and never bundled into client code or `.env.example`. |
| Database Access Control | `firestore.rules` | Enforces default-deny, requires verified Google Auth (`email_verified == true`) admin status for writes, and validates field keys, types, and sizes. |
| Safe Rendering | `src/utils/textFormatter.tsx` | Parses formatted text into React JSX elements without `dangerouslySetInnerHTML`, `innerHTML`, or raw HTML injection. |
| Client Session Handling | `src/App.tsx`, `src/components/AdminPanel.tsx` | Uses Firebase Auth token state in React memory only; no passwords or credentials are saved in `localStorage`. |
| Dependency Audit | `package.json` | Audit run via `bun audit`; note transitive advisories exist in upstream `firebase`, `express`, `vite`, and `@google/genai` sub-packages (upgradeable via `install_applet_package` if desired). |

## PoC Verification

### Unauthenticated Knowledge Base Overwrite & User Credential Scraping

#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Authentication & Public Plaintext Credentials in Firestore |
| Impact | Critical |
| Affected File | `firestore.rules:45-62`, `src/lib/dbService.ts:135-160` |
| Test Scenario | Unauthenticated `LIST /users` or `UPDATE /configs/pumps` request using the project ID and Firestore database ID. |

#### How It Was Fixed
Removed the `/users` collection integration, removed hardcoded passwords/PINs, switched administrator login to Google Sign-In (`firebase/auth`), and deployed hardened `firestore.rules` checked with `@firebase/eslint-plugin-security-rules`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Anonymous request targets `/users/{username}` or lists `/configs` | Reaches `match /users/{username}` and `match /configs/{configId}` in `firestore.rules` |
| 2 | Rules evaluate `allow read, write: if false;` on `/users` and `allow list: if false;` / `allow update: if isAdmin() ...` on `/configs` | `request.auth` is null (or unverified/non-admin) |
| 3 | Final result | **Blocked with PERMISSION_DENIED** |

#### Conclusion
**Fix Verified** - Neither anonymous visitors nor non-admin signed-in users can read account records or modify knowledge base documents in Firestore.

### Unauthenticated AI Quota Drain via Server Proxy

#### Summary
| Field | Value |
|---|---|
| Issue Type | Unauthenticated Server API Proxy & Raw Error Disclosure |
| Impact | High |
| Affected File | `server.ts:39-111` |
| Test Scenario | `POST /api/gemini/generate` with `{ "prompt": "test" }` and no authorization or enabled feature flag. |

#### How It Was Fixed
Removed the mock key fallback, gated `/api/gemini/generate` behind server environment variables (`ENABLE_AI_COPILOT` and `AI_PROXY_TOKEN`), enforced prompt type/length checks, and scrubbed error responses.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Unauthenticated `POST` arrives at `/api/gemini/generate` in `server.ts` | Request enters route handler |
| 2 | `process.env.ENABLE_AI_COPILOT !== "true"` check executes on line 41 | Condition evaluates true when AI diagnostics is off |
| 3 | Server responds with HTTP `403` before touching `GEMINI_API_KEY` or `GoogleGenAI` | **Handled Safely** |

#### Conclusion
**Fix Verified** - External callers cannot invoke Gemini or leak server errors through `/api/gemini/generate`.
