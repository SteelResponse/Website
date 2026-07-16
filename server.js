
const http = require("http");
const fs = require("fs");
const path = require("path");
const os = require("os");
const crypto = require("crypto");
const { createClient } = require("@supabase/supabase-js");

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const PUBLIC = path.join(ROOT, "public");
const TEMP_UPLOAD_DIR = path.join(os.tmpdir(), "steel-response-rebar-uploads");
const MAX_DRAWING_BYTES = 50 * 1024 * 1024;
const SUPABASE_URL = String(process.env.SUPABASE_URL || "").trim();
const SUPABASE_SERVICE_ROLE_KEY = String(process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
const STORAGE_BUCKET = String(process.env.SUPABASE_STORAGE_BUCKET || "structural-drawings").trim();

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}

fs.mkdirSync(TEMP_UPLOAD_DIR, { recursive: true });

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false
  },
  global: {
    headers: {"X-Application-Name": "steel-response-rebar-portal"}
  }
});

let dbCache = null;
let persistenceQueue = Promise.resolve();

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}
function verifyPassword(password, stored) {
  const [salt, original] = String(stored || "").split(":");
  if (!salt || !original) return false;
  const test = crypto.scryptSync(password, salt, 64);
  const originalBuffer = Buffer.from(original, "hex");
  return test.length === originalBuffer.length &&
    crypto.timingSafeEqual(test, originalBuffer);
}
function configuredAdministrator() {
  const email = String(process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = String(process.env.ADMIN_PASSWORD || "");
  const company = String(process.env.ADMIN_COMPANY || "Steel Response LLC").trim();

  if (process.env.NODE_ENV === "production" && (!email || !password)) {
    throw new Error(
      "ADMIN_EMAIL and ADMIN_PASSWORD must both be set in Render environment variables."
    );
  }

  return {
    email: email || "admin@steelresponse.local",
    password: password || "ChangeMe123!",
    company
  };
}
const PRICED_BAR_SIZES = ["3","4","5","6","7","8","9","10","11","14","18"];

function defaultMaterialRates(blackRate=0.60,epoxyRate=0.60) {
  return Object.fromEntries(PRICED_BAR_SIZES.map(size=>[
    size,
    {
      Black:Number(blackRate),
      Epoxy:Number(epoxyRate)
    }
  ]));
}
function defaultSettings() {
  return {
    materialRatesBySize:defaultMaterialRates(),
    markupPercent:20,
    fabricationPerLb:0.08,
    truckCapacityLb:44000,
    chargePerTruck:1500,
    taxPercent:0,
    quoteValidityDays:7
  };
}
function createDefaultDb() {
  const admin = configuredAdministrator();
  const createdAt = new Date().toISOString();

  return {
    users: [{
      id: crypto.randomUUID(),
      email: admin.email,
      passwordHash: hashPassword(admin.password),
      company: admin.company,
      role: "admin",
      accountStatus: "approved",
      createdAt,
      approvedAt: createdAt
    }],
    settings: defaultSettings(),
    quotes: [],
    drawings: []
  };
}
function synchronizeConfiguredAdministrator(db) {
  const configured=configuredAdministrator();
  let changed=false;

  let recoveryAdmin=db.users.find(user=>
    String(user.email||"").trim().toLowerCase()===configured.email
  );

  if(recoveryAdmin && recoveryAdmin.role!=="admin"){
    recoveryAdmin.role="admin";
    recoveryAdmin.accountStatus="approved";
    recoveryAdmin.approvedAt=recoveryAdmin.approvedAt||new Date().toISOString();
    recoveryAdmin.adminGrantedAt=new Date().toISOString();
    recoveryAdmin.adminGrantedBy="Render recovery configuration";
    changed=true;
  }

  if(!recoveryAdmin){
    const createdAt=new Date().toISOString();
    recoveryAdmin={
      id:crypto.randomUUID(),
      email:configured.email,
      passwordHash:hashPassword(configured.password),
      company:configured.company,
      role:"admin",
      accountStatus:"approved",
      primaryAdmin:true,
      createdAt,
      approvedAt:createdAt,
      adminGrantedAt:createdAt,
      adminGrantedBy:"Render recovery configuration"
    };
    db.users.unshift(recoveryAdmin);
    changed=true;
  }

  for(const user of db.users){
    const shouldBePrimary=user.id===recoveryAdmin.id;
    if(Boolean(user.primaryAdmin)!==shouldBePrimary){
      user.primaryAdmin=shouldBePrimary;
      changed=true;
    }
  }

  if(recoveryAdmin.company!==configured.company){
    recoveryAdmin.company=configured.company;
    changed=true;
  }
  if(!verifyPassword(configured.password,recoveryAdmin.passwordHash)){
    recoveryAdmin.passwordHash=hashPassword(configured.password);
    recoveryAdmin.passwordChangedAt=new Date().toISOString();
    recoveryAdmin.passwordChangedBy="Render recovery configuration";
    changed=true;
  }
  if(recoveryAdmin.accountStatus!=="approved"){
    recoveryAdmin.accountStatus="approved";
    recoveryAdmin.approvedAt=new Date().toISOString();
    changed=true;
  }

  return changed;
}
function migrateDb(db) {
  let changed = false;
  db.users = Array.isArray(db.users) ? db.users : [];
  db.quotes = Array.isArray(db.quotes) ? db.quotes : [];
  db.drawings = Array.isArray(db.drawings) ? db.drawings : [];
  if (!db.settings) {
    db.settings = defaultSettings();
    changed = true;
  } else {
    const legacySingleRate = Number(db.settings.materialCostPerLb);
    const legacyBlackRate = Number(db.settings.blackMaterialCostPerLb);
    const legacyEpoxyRate = Number(db.settings.epoxyMaterialCostPerLb);

    const blackFallback = Number.isFinite(legacyBlackRate)
      ? legacyBlackRate
      : (Number.isFinite(legacySingleRate) ? legacySingleRate : 0.60);
    const epoxyFallback = Number.isFinite(legacyEpoxyRate)
      ? legacyEpoxyRate
      : blackFallback;

    if (!db.settings.materialRatesBySize ||
        typeof db.settings.materialRatesBySize !== "object") {
      db.settings.materialRatesBySize=defaultMaterialRates(
        blackFallback,
        epoxyFallback
      );
      changed=true;
    } else {
      for (const size of PRICED_BAR_SIZES) {
        const current=db.settings.materialRatesBySize[size];
        if (!current || typeof current !== "object") {
          db.settings.materialRatesBySize[size]={
            Black:blackFallback,
            Epoxy:epoxyFallback
          };
          changed=true;
          continue;
        }
        if (!Number.isFinite(Number(current.Black))) {
          current.Black=blackFallback;
          changed=true;
        }
        if (!Number.isFinite(Number(current.Epoxy))) {
          current.Epoxy=epoxyFallback;
          changed=true;
        }
      }
    }

    for (const legacyKey of [
      "materialCostPerLb",
      "blackMaterialCostPerLb",
      "epoxyMaterialCostPerLb"
    ]) {
      if (Object.prototype.hasOwnProperty.call(db.settings,legacyKey)) {
        delete db.settings[legacyKey];
        changed=true;
      }
    }
  }

  db.users.forEach(user => {
    if (!user.accountStatus) {
      user.accountStatus = "approved";
      user.approvedAt = user.approvedAt || user.createdAt || new Date().toISOString();
      changed = true;
    }
    if(user.role==="admin"){
      if(user.accountStatus!=="approved"){
        user.accountStatus="approved";
        user.approvedAt=user.approvedAt||new Date().toISOString();
        changed=true;
      }
      if(!user.adminGrantedAt){
        user.adminGrantedAt=user.createdAt||new Date().toISOString();
        changed=true;
      }
      if(!user.adminGrantedBy){
        user.adminGrantedBy=user.primaryAdmin
          ? "Render recovery configuration"
          : "Existing administrator";
        changed=true;
      }
    }
  });

  if (synchronizeConfiguredAdministrator(db)) changed = true;
  return changed;
}

async function initializeDatabase() {
  const {data, error} = await supabase
    .from("app_state")
    .select("data")
    .eq("id", "main")
    .maybeSingle();

  if (error) {
    throw new Error(`Supabase database initialization failed: ${error.message}`);
  }

  if (data?.data) {
    dbCache = data.data;
    const changed = migrateDb(dbCache);
    if (changed) await writeDb(dbCache);
  } else {
    dbCache = createDefaultDb();
    await writeDb(dbCache);
  }

  const administrator = dbCache.users.find(user => user.role === "admin");
  console.log(`Administrator login synchronized for ${administrator.email}`);
}
function readDb() {
  if (!dbCache) throw new Error("Application database is not initialized.");
  return dbCache;
}
function writeDb(db) {
  dbCache = db;
  const snapshot = JSON.parse(JSON.stringify(db));
  persistenceQueue = persistenceQueue
    .catch(error => {
      console.error("Previous Supabase persistence error:", error);
    })
    .then(async () => {
      const {error} = await supabase
        .from("app_state")
        .upsert({
          id: "main",
          data: snapshot,
          updated_at: new Date().toISOString()
        }, {onConflict: "id"});
      if (error) throw new Error(`Supabase persistence failed: ${error.message}`);
    });
  return persistenceQueue;
}

const PRICING_SETTING_RULES = {
  markupPercent: {min:0, max:500, label:"Markup percentage"},
  fabricationPerLb: {min:0, max:100, label:"Fabrication charge per pound"},
  truckCapacityLb: {min:1, max:200000, label:"Truck capacity"},
  chargePerTruck: {min:0, max:100000, label:"Delivery charge per truck"},
  taxPercent: {min:0, max:100, label:"Tax percentage"},
  quoteValidityDays: {min:1, max:365, label:"Quote-validity days"}
};

function pricingNumber(value,label,min=0,max=100) {
  const raw=String(value??"").trim();
  if(raw===""){
    const error=new Error(`${label} cannot be blank.`);
    error.status=400;
    throw error;
  }

  const number=Number(raw);
  if(!Number.isFinite(number)){
    const error=new Error(`${label} must be a number.`);
    error.status=400;
    throw error;
  }
  if(number<min||number>max){
    const error=new Error(`${label} must be between ${min} and ${max}.`);
    error.status=400;
    throw error;
  }
  return number;
}

function validatePricingSettings(body,currentSettings) {
  const next=JSON.parse(JSON.stringify(currentSettings));
  next.materialRatesBySize=next.materialRatesBySize||defaultMaterialRates();

  if(body.materialRatesBySize!==undefined){
    if(!body.materialRatesBySize ||
       typeof body.materialRatesBySize!=="object" ||
       Array.isArray(body.materialRatesBySize)){
      const error=new Error("Material rates must be supplied by bar size.");
      error.status=400;
      throw error;
    }

    for(const size of PRICED_BAR_SIZES){
      const submitted=body.materialRatesBySize[size];
      if(!submitted||typeof submitted!=="object"){
        const error=new Error(`Material rates are required for #${size}.`);
        error.status=400;
        throw error;
      }

      next.materialRatesBySize[size]={
        Black:pricingNumber(
          submitted.Black,
          `#${size} Black material cost per pound`
        ),
        Epoxy:pricingNumber(
          submitted.Epoxy,
          `#${size} Epoxy material cost per pound`
        )
      };
    }
  }

  for(const [key,rule] of Object.entries(PRICING_SETTING_RULES)){
    if(body[key]===undefined)continue;
    next[key]=pricingNumber(body[key],rule.label,rule.min,rule.max);
  }

  return next;
}

function settingsMatch(expected,actual) {
  if(!actual)return false;

  const generalMatches=Object.keys(PRICING_SETTING_RULES).every(key=>
    Number(expected[key])===Number(actual[key])
  );
  if(!generalMatches)return false;

  return PRICED_BAR_SIZES.every(size=>
    Number(expected.materialRatesBySize?.[size]?.Black)===
      Number(actual.materialRatesBySize?.[size]?.Black) &&
    Number(expected.materialRatesBySize?.[size]?.Epoxy)===
      Number(actual.materialRatesBySize?.[size]?.Epoxy)
  );
}

async function verifyPersistedSettings(expectedSettings) {
  const {data, error} = await supabase
    .from("app_state")
    .select("data")
    .eq("id", "main")
    .single();

  if (error) {
    throw new Error(`Could not verify saved pricing: ${error.message}`);
  }

  const storedSettings = data?.data?.settings;
  if (!storedSettings || !settingsMatch(expectedSettings, storedSettings)) {
    throw new Error(
      "Supabase did not return the pricing values that were just saved."
    );
  }

  return storedSettings;
}

function send(res, status, body, type = "application/json") {
  res.writeHead(status, {"Content-Type": type, "Cache-Control": "no-store"});
  res.end(type === "application/json" ? JSON.stringify(body) : body);
}
function parseBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", c => {
      raw += c;
      if (raw.length > 2_000_000) reject(new Error("Request too large"));
    });
    req.on("end", () => {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch { reject(new Error("Invalid JSON")); }
    });
  });
}

const DRAWING_EXTENSIONS = new Set([
  ".pdf", ".dwg", ".dxf", ".png", ".jpg", ".jpeg", ".tif", ".tiff"
]);

function safeDrawingFilename(value) {
  let decoded = String(value || "drawing");
  try { decoded = decodeURIComponent(decoded); } catch {}
  decoded = path.basename(decoded)
    .replace(/[\x00-\x1F\x7F]/g, "")
    .replace(/[<>:"/\\|?*]/g, "_")
    .trim();
  if (!decoded) decoded = "drawing";
  const ext = path.extname(decoded).toLowerCase();
  const base = path.basename(decoded, ext).slice(0, 100) || "drawing";
  return `${base}${ext}`;
}
function publicDrawing(drawing) {
  return {
    id: drawing.id,
    filename: drawing.originalName,
    mimeType: drawing.mimeType,
    sizeBytes: drawing.sizeBytes,
    uploadedAt: drawing.uploadedAt,
    status: drawing.status,
    quoteId: drawing.quoteId || ""
  };
}
function receiveUploadToFile(req, targetPath, maxBytes) {
  return new Promise((resolve, reject) => {
    let received = 0;
    let settled = false;
    const output = fs.createWriteStream(targetPath, {flags: "wx"});

    const fail = error => {
      if (settled) return;
      settled = true;
      try { req.unpipe(output); } catch {}
      try { output.destroy(); } catch {}
      try { fs.rmSync(targetPath, {force: true}); } catch {}
      try { req.resume(); } catch {}
      reject(error);
    };

    req.on("data", chunk => {
      received += chunk.length;
      if (received > maxBytes) {
        const error = new Error("Drawing exceeds the 50 MB file-size limit.");
        error.status = 413;
        fail(error);
      }
    });
    req.on("aborted", () => fail(new Error("Upload was interrupted.")));
    req.on("error", fail);
    output.on("error", fail);
    output.on("finish", () => {
      if (!settled) {
        settled = true;
        resolve(received);
      }
    });
    req.pipe(output);
  });
}
async function sendDrawingDownload(res, drawing) {
  const {data, error} = await supabase.storage
    .from(STORAGE_BUCKET)
    .download(drawing.storedName);

  if (error || !data) {
    return send(res, 404, {error: "Drawing file was not found in storage."});
  }

  const buffer = Buffer.from(await data.arrayBuffer());
  res.writeHead(200, {
    "Content-Type": drawing.mimeType || "application/octet-stream",
    "Content-Length": buffer.length,
    "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(drawing.originalName)}`,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  });
  res.end(buffer);
}

const SESSION_LIFETIME_SECONDS = 7 * 24 * 60 * 60;
const SESSION_SIGNING_KEY = crypto
  .createHash("sha256")
  .update(
    String(process.env.SESSION_SECRET || SUPABASE_SERVICE_ROLE_KEY)
  )
  .digest();

function base64UrlEncode(value) {
  return Buffer.from(value)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}
function base64UrlDecode(value) {
  const normalized = String(value)
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  const padding = "=".repeat((4 - normalized.length % 4) % 4);
  return Buffer.from(normalized + padding, "base64");
}
function signSessionPayload(encodedPayload) {
  return base64UrlEncode(
    crypto.createHmac("sha256", SESSION_SIGNING_KEY)
      .update(encodedPayload)
      .digest()
  );
}
function issueSessionToken(user) {
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    sub: user.id,
    iat: now,
    exp: now + SESSION_LIFETIME_SECONDS,
    nonce: crypto.randomBytes(8).toString("hex")
  };
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signature = signSessionPayload(encodedPayload);
  return `${encodedPayload}.${signature}`;
}
function readBearerToken(req) {
  const authorization = String(req.headers.authorization || "");
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : "";
}
function verifySessionToken(token) {
  const [encodedPayload, providedSignature, extra] = String(token || "").split(".");
  if (!encodedPayload || !providedSignature || extra !== undefined) return null;

  const expectedSignature = signSessionPayload(encodedPayload);
  const providedBuffer = Buffer.from(providedSignature);
  const expectedBuffer = Buffer.from(expectedSignature);
  if (
    providedBuffer.length !== expectedBuffer.length ||
    !crypto.timingSafeEqual(providedBuffer, expectedBuffer)
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(base64UrlDecode(encodedPayload).toString("utf8"));
    const now = Math.floor(Date.now() / 1000);
    if (!payload.sub || !payload.exp || payload.exp <= now) return null;
    return payload;
  } catch {
    return null;
  }
}
function getSession(req) {
  const payload = verifySessionToken(readBearerToken(req));
  if (!payload) return null;

  const db = readDb();
  const user = db.users.find(item => item.id === payload.sub);
  if (!user) return null;
  if ((user.accountStatus || "approved") !== "approved") return null;

  return safeUser(user);
}
function requireAuth(req, res, role) {
  const session = getSession(req);
  if (!session) {
    send(res, 401, {
      error: "Your session has expired. Please sign in again.",
      code: "SESSION_EXPIRED"
    });
    return null;
  }
  if (role && session.role !== role) {
    send(res, 403, {
      error: "Administrator access is required.",
      code: "ADMIN_REQUIRED"
    });
    return null;
  }
  return session;
}

function safeUser(u) {
  return {
    id:u.id,
    email:u.email,
    company:u.company,
    role:u.role,
    accountStatus:u.accountStatus || "approved"
  };
}
function publicAccountUser(u) {
  return {
    id:u.id,
    email:u.email,
    company:u.company,
    role:u.role,
    accountStatus:u.accountStatus || "approved",
    createdAt:u.createdAt || "",
    approvedAt:u.approvedAt || "",
    approvedBy:u.approvedBy || "",
    rejectedAt:u.rejectedAt || "",
    rejectedBy:u.rejectedBy || "",
    passwordChangedAt:u.passwordChangedAt || "",
    passwordChangedBy:u.passwordChangedBy || "",
    primaryAdmin:Boolean(u.primaryAdmin),
    adminGrantedAt:u.adminGrantedAt || "",
    adminGrantedBy:u.adminGrantedBy || ""
  };
}
function revokeUserSessions(userId) {
  // Signed sessions are checked against the current database account status
  // on every request, so pending/rejected users are invalidated immediately.
  return userId;
}
function assignAutomaticBarMarks(lines) {
  const counters = {};
  return (Array.isArray(lines) ? lines : []).map(line => {
    const copy = {...line};
    if (copy.shape === "STRAIGHT") {
      copy.mark = "";
      return copy;
    }
    const size = String(copy.barSize || "").replace(/\D/g, "") || "0";
    counters[size] = (counters[size] || 0) + 1;
    copy.mark = `${size}${String(counters[size]).padStart(2, "0")}`;
    return copy;
  });
}

function calculateQuote(lines,settings) {
  const weights={
    3:.376,4:.668,5:1.043,6:1.502,7:2.044,8:2.67,
    9:3.4,10:4.303,11:5.313,14:7.65,18:13.6
  };

  const legacySingleRate=Number(settings.materialCostPerLb);
  const legacyBlackRate=Number(settings.blackMaterialCostPerLb);
  const legacyEpoxyRate=Number(settings.epoxyMaterialCostPerLb);
  const blackFallback=Number.isFinite(legacyBlackRate)
    ? legacyBlackRate
    : (Number.isFinite(legacySingleRate)?legacySingleRate:0);
  const epoxyFallback=Number.isFinite(legacyEpoxyRate)
    ? legacyEpoxyRate
    : blackFallback;

  const rates=settings.materialRatesBySize||defaultMaterialRates(
    blackFallback,
    epoxyFallback
  );

  let totalWeight=0;
  let blackWeight=0;
  let epoxyWeight=0;
  let totalLengthFt=0;
  let totalPieces=0;
  let blackMaterialCost=0;
  let epoxyMaterialCost=0;
  const materialBySize={};

  const calculatedLines=lines.map(line=>{
    const size=String(line.barSize||"");
    const cutLengthFt=Math.max(0,Number(line.cutLengthIn||0)/12);
    const qty=Math.max(0,Number(line.quantity||0));
    const unitWeight=cutLengthFt*(weights[size]||0);
    const lineWeight=unitWeight*qty;
    const lineTotalLengthFt=cutLengthFt*qty;
    const coating=String(line.coating||"Black").toLowerCase()==="epoxy"
      ? "Epoxy"
      : "Black";

    const sizeRates=rates[size]||{
      Black:blackFallback,
      Epoxy:epoxyFallback
    };
    const materialRatePerLb=Number(sizeRates[coating]??0);
    const lineMaterialCost=lineWeight*materialRatePerLb;

    totalWeight+=lineWeight;
    totalLengthFt+=lineTotalLengthFt;
    totalPieces+=qty;

    if(!materialBySize[size]){
      materialBySize[size]={
        blackWeight:0,
        epoxyWeight:0,
        blackMaterialCost:0,
        epoxyMaterialCost:0
      };
    }

    if(coating==="Epoxy"){
      epoxyWeight+=lineWeight;
      epoxyMaterialCost+=lineMaterialCost;
      materialBySize[size].epoxyWeight+=lineWeight;
      materialBySize[size].epoxyMaterialCost+=lineMaterialCost;
    }else{
      blackWeight+=lineWeight;
      blackMaterialCost+=lineMaterialCost;
      materialBySize[size].blackWeight+=lineWeight;
      materialBySize[size].blackMaterialCost+=lineMaterialCost;
    }

    return {
      ...line,
      barSize:size,
      coating,
      cutLengthFt,
      lineTotalLengthFt,
      unitWeight,
      lineWeight,
      materialRatePerLb,
      lineMaterialCost
    };
  });

  const materialCost=blackMaterialCost+epoxyMaterialCost;
  const markup=materialCost*Number(settings.markupPercent)/100;
  const fabrication=totalWeight*Number(settings.fabricationPerLb);
  const truckCount=totalWeight>0
    ? Math.ceil(totalWeight/Number(settings.truckCapacityLb))
    : 0;
  const delivery=truckCount*Number(settings.chargePerTruck);
  const subtotal=materialCost+markup+fabrication+delivery;
  const tax=subtotal*Number(settings.taxPercent)/100;

  return {
    lines:calculatedLines,
    totals:{
      totalLengthFt,
      totalPieces,
      totalWeight,
      blackWeight,
      epoxyWeight,
      blackMaterialCost,
      epoxyMaterialCost,
      materialBySize,
      materialCost,
      markup,
      fabrication,
      truckCount,
      delivery,
      subtotal,
      tax,
      grandTotal:subtotal+tax
    }
  };
}

function asciiText(value, maxLength) {
  return String(value ?? "")
    .normalize("NFKD")
    .replace(/[^\x20-\x7E]/g, "")
    .toUpperCase()
    .slice(0, maxLength);
}
function fixed(value, width, align = "left") {
  const text = asciiText(value, width);
  return align === "right" ? text.padStart(width) : text.padEnd(width);
}
function barSizeCode(size) {
  const codes = {3:"3",4:"4",5:"5",6:"6",7:"7",8:"8",9:"9",10:"A",11:"B",14:"D",18:"H"};
  return codes[Number(size)] || String(size).slice(-1);
}
function asaDimension(totalInches) {
  const quarterUnits = Math.max(0, Math.round((Number(totalInches) || 0) * 4));
  const feet = Math.floor(quarterUnits / 48);
  const remainder = quarterUnits - feet * 48;
  const inches = Math.floor(remainder / 4);
  const quarter = remainder % 4;
  return `${feet}${String(inches).padStart(2, "0")}${quarter ? quarter : ""}`;
}
function asaShapeCode(shape) {
  const code = asciiText(shape, 7);
  if (/^\d+$/.test(code)) return code.padStart(3).padEnd(7);
  return code.padEnd(7);
}
function asaMark(value, fallback) {
  return asciiText(value || fallback, 7).replace(/\s+/g, "");
}
function defaultAsaFields(quote) {
  const quoteDigits = String(quote.quoteNumber || "").replace(/\D/g, "").slice(-5);
  return {
    jobNumber: asciiText(quote.asa?.jobNumber || quote.quoteNumber || `JOB${quoteDigits}`, 10),
    release: asciiText(quote.asa?.release || `R${quoteDigits || "001"}`, 6),
    description: asciiText(quote.asa?.description || "APPROVED RELEASE", 18),
    drawing: asciiText(quote.asa?.drawing || "", 13),
    materialCode: asciiText(quote.asa?.materialCode || "60", 6),
  };
}
function generateAsaFile(quote) {
  const config = defaultAsaFields(quote);
  const job = fixed(config.jobNumber, 10);
  const customer = fixed(quote.company || "CUSTOMER", 21);
  const project = fixed(quote.projectName || "PROJECT", 22);
  const release = fixed(config.release, 6);
  const description = fixed(config.description, 18);
  const material = fixed(config.materialCode, 6);
  const materialWide = fixed(config.materialCode, 11);
  const drawing = fixed(config.drawing, 13, "right");
  const capacity = fixed(Math.round(Number(quote.settingsSnapshot?.truckCapacityLb || 40000)), 5, "right");
  const notes = fixed(quote.adminNotes || quote.notes || "", 46);

  const lines = [];
  lines.push(`1A ${job}${customer}${project}0  0                 NIII           `);

  const usedMarks = new Set();
  const prepared = assignAutomaticBarMarks(quote.lines || []).map((line, index) => {
    const isStraight = line.shape === "STRAIGHT";
    let mark = "";
    if (!isStraight) {
      const preferred = asaMark(line.mark, `M${String(index + 1).padStart(3, "0")}`);
      mark = preferred;
      let suffix = 1;
      while (usedMarks.has(mark)) {
        mark = asaMark(`${preferred.slice(0, 5)}${suffix}`, `M${String(index + 1).padStart(3, "0")}`);
        suffix += 1;
      }
      usedMarks.add(mark);
    }
    return {...line, isStraight, exportMark: mark};
  });

  const dimensionOrder = ["A","B","C","D","E","F/R","G","H","J","K","O","EXTRA"];
  for (const line of prepared.filter(x => !x.isStraight)) {
    const dims = line.dims || {};
    const values = {
      A: dims.A, B: dims.B, C: dims.C, D: dims.D, E: dims.E,
      "F/R": Number(dims.R || 0) > 0 ? dims.R : dims.F,
      G: dims.G, H: dims.H, J: dims.J, K: dims.K, O: dims.O,
      EXTRA: 0
    };
    const dimensionFields = dimensionOrder
      .map(letter => Number(values[letter] || 0) > 0 ? fixed(asaDimension(values[letter]), 5) : " ".repeat(5))
      .join("");
    const record =
      "2R " +
      barSizeCode(line.barSize) +
      asaShapeCode(line.shape) +
      fixed(line.exportMark, 7) +
      dimensionFields +
      fixed(asaDimension(line.cutLengthIn), 8, "right");
    lines.push(record);
  }

  lines.push("8");

  const releaseDescription = fixed(`${config.release} ${config.description}`, 32);
  lines.push(`3A ${job}${release}${releaseDescription}${drawing} ARS`);
  lines.push(`3B ${description}${material}${materialWide}${capacity} `);
  lines.push(`3J ${notes}`);

  for (const line of prepared) {
    const quantity = fixed(Math.max(0, Math.round(Number(line.quantity || 0))), 6, "right");
    if (line.isStraight) {
      const record =
        "6R" +
        quantity + " " +
        fixed(barSizeCode(line.barSize), 5, "right") + " " +
        fixed(asaDimension(line.cutLengthIn), 5, "right") + " " +
        " ".repeat(11);
      lines.push(record);
    } else {
      const record =
        "6R" +
        quantity + " " +
        " ".repeat(12) +
        fixed(line.exportMark, 6);
      lines.push(record);
    }
  }

  const weight = Math.round(Number(quote.totals?.totalWeight || 0));
  lines.push(`8 WEIGHT:${fixed(weight, 8, "right")} DEF: I3TTTYA    XX X   X`);

  return lines.join("\r\n") + "\r\n";
}
function sendDownload(res, filename, content) {
  const safeFilename = asciiText(filename, 80).replace(/[^A-Z0-9._-]/g, "_");
  const data = Buffer.from(content, "ascii");
  res.writeHead(200, {
    "Content-Type": "application/octet-stream",
    "Content-Disposition": `attachment; filename="${safeFilename}"`,
    "Content-Length": data.length,
    "Cache-Control": "no-store",
  });
  res.end(data);
}

function nextQuoteNumber(quotes) {
  const highest = (Array.isArray(quotes) ? quotes : []).reduce((max, quote) => {
    const match = String(quote.quoteNumber || "").match(/(\d+)$/);
    const value = match ? Number(match[1]) : 0;
    return Number.isFinite(value) ? Math.max(max, value) : max;
  }, 0);

  return `SR-${String(highest + 1).padStart(5, "0")}`;
}

const api = {
  async register(req, res) {
    const b = await parseBody(req);
    const email = String(b.email || "").trim().toLowerCase();
    if (!email || !b.password || !b.company) return send(res, 400, {error:"Company, email, and password are required."});
    const db = readDb();
    if (db.users.some(u => u.email === email)) return send(res, 409, {error:"Email already registered."});
    const user = {
      id:crypto.randomUUID(),
      email,
      passwordHash:hashPassword(b.password),
      company:String(b.company).trim(),
      role:"customer",
      accountStatus:"pending",
      createdAt:new Date().toISOString()
    };
    db.users.push(user);
    await writeDb(db);
    send(res, 201, {
      ok:true,
      accountStatus:"pending",
      message:"Account submitted for administrator approval."
    });
  },
  async login(req, res) {
    const b = await parseBody(req);
    const db = readDb();
    const user = db.users.find(u => u.email === String(b.email||"").toLowerCase());
    if (!user || !verifyPassword(String(b.password||""), user.passwordHash)) {
      return send(res, 401, {error:"Invalid email or password."});
    }
    const status=user.accountStatus || "approved";
    if (status === "pending") {
      return send(res, 403, {error:"Your account is awaiting administrator approval."});
    }
    if (status === "rejected") {
      return send(res, 403, {error:"Your account registration was not approved. Contact Steel Response for assistance."});
    }
    if (status !== "approved") {
      return send(res, 403, {error:"Your account is not active."});
    }
    const token = issueSessionToken(user);
    send(res, 200, {
      token,
      expiresIn: SESSION_LIFETIME_SECONDS,
      user:safeUser(user)
    });
  },
  me(req, res) {
    const s = requireAuth(req,res); if(!s)return;
    send(res,200,{user:s});
  },
  listAdminUsers(req,res) {
    const session=requireAuth(req,res,"admin"); if(!session)return;
    const db=readDb();
    const administrators=db.users
      .filter(user=>user.role==="admin")
      .map(publicAccountUser)
      .sort((a,b)=>{
        if(a.primaryAdmin!==b.primaryAdmin)return a.primaryAdmin?-1:1;
        return String(a.company||a.email).localeCompare(String(b.company||b.email));
      });

    send(res,200,{
      administrators,
      currentAdminId:session.id,
      administratorCount:administrators.length
    });
  },
  async createAdminUser(req,res) {
    const session=requireAuth(req,res,"admin"); if(!session)return;
    const body=await parseBody(req);
    const email=String(body.email||"").trim().toLowerCase();
    const company=String(body.company||"").trim();
    const password=String(body.password||"");

    if(!company||!email||!password){
      return send(res,400,{error:"Company, email, and password are required."});
    }
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
      return send(res,400,{error:"Enter a valid administrator email address."});
    }
    if(password.length<8||password.length>128){
      return send(res,400,{error:"Administrator passwords must contain 8 to 128 characters."});
    }

    const db=readDb();
    if(db.users.some(user=>String(user.email||"").toLowerCase()===email)){
      return send(res,409,{error:"That email address is already registered."});
    }

    const createdAt=new Date().toISOString();
    const administrator={
      id:crypto.randomUUID(),
      email,
      passwordHash:hashPassword(password),
      company,
      role:"admin",
      accountStatus:"approved",
      primaryAdmin:false,
      createdAt,
      approvedAt:createdAt,
      approvedBy:session.email,
      adminGrantedAt:createdAt,
      adminGrantedBy:session.email
    };

    db.users.push(administrator);
    await writeDb(db);

    send(res,201,{
      ok:true,
      administrator:publicAccountUser(administrator)
    });
  },
  async promoteAccountToAdmin(req,res,id) {
    const session=requireAuth(req,res,"admin"); if(!session)return;
    const db=readDb();
    const account=db.users.find(user=>user.id===id);

    if(!account)return send(res,404,{error:"Customer account not found."});
    if(account.role==="admin"){
      return send(res,409,{error:"This account is already an administrator."});
    }
    if((account.accountStatus||"approved")!=="approved"){
      return send(res,409,{error:"Approve the customer account before granting administrator access."});
    }

    account.role="admin";
    account.primaryAdmin=false;
    account.adminGrantedAt=new Date().toISOString();
    account.adminGrantedBy=session.email;

    await writeDb(db);

    send(res,200,{
      ok:true,
      administrator:publicAccountUser(account)
    });
  },
  async updateAdminPassword(req,res,id) {
    const session=requireAuth(req,res,"admin"); if(!session)return;
    const body=await parseBody(req);
    const password=String(body.password||"");
    const db=readDb();
    const administrator=db.users.find(user=>user.id===id&&user.role==="admin");

    if(!administrator)return send(res,404,{error:"Administrator account not found."});
    if(administrator.primaryAdmin){
      return send(res,409,{
        error:"The recovery administrator password is managed by ADMIN_PASSWORD in Render."
      });
    }
    if(password.length<8||password.length>128){
      return send(res,400,{error:"Administrator passwords must contain 8 to 128 characters."});
    }

    administrator.passwordHash=hashPassword(password);
    administrator.passwordChangedAt=new Date().toISOString();
    administrator.passwordChangedBy=session.email;

    await writeDb(db);

    send(res,200,{
      ok:true,
      administrator:publicAccountUser(administrator)
    });
  },
  async removeAdminAccess(req,res,id) {
    const session=requireAuth(req,res,"admin"); if(!session)return;
    const db=readDb();
    const administrator=db.users.find(user=>user.id===id&&user.role==="admin");

    if(!administrator)return send(res,404,{error:"Administrator account not found."});
    if(administrator.primaryAdmin){
      return send(res,409,{error:"The Render recovery administrator cannot be demoted."});
    }
    if(administrator.id===session.id){
      return send(res,409,{error:"Another administrator must remove your administrator access."});
    }

    const administratorCount=db.users.filter(user=>user.role==="admin").length;
    if(administratorCount<=1){
      return send(res,409,{error:"The last remaining administrator cannot be removed."});
    }

    administrator.role="customer";
    administrator.accountStatus="approved";
    administrator.adminRemovedAt=new Date().toISOString();
    administrator.adminRemovedBy=session.email;
    delete administrator.adminGrantedAt;
    delete administrator.adminGrantedBy;
    administrator.primaryAdmin=false;

    await writeDb(db);

    send(res,200,{
      ok:true,
      user:publicAccountUser(administrator)
    });
  },
  listAccounts(req,res) {
    const s=requireAuth(req,res,"admin"); if(!s)return;
    const db=readDb();
    const users=db.users
      .filter(user=>user.role!=="admin")
      .map(publicAccountUser)
      .sort((a,b)=>{
        const rank={pending:0,approved:1,rejected:2};
        const statusDiff=(rank[a.accountStatus]??9)-(rank[b.accountStatus]??9);
        if(statusDiff!==0)return statusDiff;
        return String(b.createdAt).localeCompare(String(a.createdAt));
      });
    send(res,200,{users});
  },
  async updateAccountStatus(req,res,id) {
    const s=requireAuth(req,res,"admin"); if(!s)return;
    const b=await parseBody(req);
    const requested=String(b.status||"").toLowerCase();
    if(!["approved","pending","rejected"].includes(requested)) {
      return send(res,400,{error:"Status must be approved, pending, or rejected."});
    }
    const db=readDb();
    const account=db.users.find(user=>user.id===id);
    if(!account)return send(res,404,{error:"Account not found."});
    if(account.role==="admin")return send(res,400,{error:"Administrator accounts cannot be changed here."});

    account.accountStatus=requested;
    if(requested==="approved"){
      account.approvedAt=new Date().toISOString();
      account.approvedBy=s.email;
      delete account.rejectedAt;
      delete account.rejectedBy;
    }else if(requested==="rejected"){
      account.rejectedAt=new Date().toISOString();
      account.rejectedBy=s.email;
      delete account.approvedAt;
      delete account.approvedBy;
      revokeUserSessions(account.id);
    }else{
      delete account.approvedAt;
      delete account.approvedBy;
      delete account.rejectedAt;
      delete account.rejectedBy;
      revokeUserSessions(account.id);
    }

    await writeDb(db);
    send(res,200,{user:publicAccountUser(account)});
  },
  async updateAccountPassword(req,res,id) {
    const session=requireAuth(req,res,"admin"); if(!session)return;
    const body=await parseBody(req);
    const password=String(body.password||"");

    if(password.length<8){
      return send(res,400,{error:"The new password must contain at least 8 characters."});
    }
    if(password.length>128){
      return send(res,400,{error:"The new password cannot exceed 128 characters."});
    }

    const db=readDb();
    const account=db.users.find(user=>user.id===id);
    if(!account)return send(res,404,{error:"Customer account not found."});
    if(account.role==="admin"){
      return send(res,400,{error:"Use the Admin Users controls to reset a secondary administrator password."});
    }

    account.passwordHash=hashPassword(password);
    account.passwordChangedAt=new Date().toISOString();
    account.passwordChangedBy=session.email;

    await writeDb(db);

    send(res,200,{
      ok:true,
      user:publicAccountUser(account),
      message:"Customer password updated."
    });
  },
  async deleteAccount(req,res,id) {
    const session=requireAuth(req,res,"admin"); if(!session)return;
    const db=readDb();
    const account=db.users.find(user=>user.id===id);

    if(!account)return send(res,404,{error:"Customer account not found."});
    if(account.role==="admin"){
      return send(res,400,{error:"Administrator accounts cannot be deleted from Customer Accounts."});
    }

    // Preserve submitted quote records and their attached drawings for business history.
    // Remove only draft/unattached drawings that belong exclusively to this customer.
    const draftDrawings=db.drawings.filter(drawing=>
      drawing.userId===account.id &&
      (!drawing.quoteId || drawing.status==="pending")
    );
    const storageObjects=[...new Set(
      draftDrawings.map(drawing=>drawing.storedName).filter(Boolean)
    )];

    if(storageObjects.length){
      const {error:storageError}=await supabase.storage
        .from(STORAGE_BUCKET)
        .remove(storageObjects);

      if(storageError){
        return send(res,500,{
          error:`Customer was not deleted because draft drawing cleanup failed: ${storageError.message}`
        });
      }
    }

    const removedDrawingIds=new Set(draftDrawings.map(drawing=>drawing.id));
    db.drawings=db.drawings.filter(drawing=>!removedDrawingIds.has(drawing.id));
    db.users=db.users.filter(user=>user.id!==account.id);

    await writeDb(db);

    send(res,200,{
      ok:true,
      deletedAccount:{
        id:account.id,
        company:account.company,
        email:account.email
      },
      deletedDraftDrawingCount:draftDrawings.length,
      preservedQuoteCount:db.quotes.filter(quote=>quote.userId===account.id).length,
      deletedBy:session.email
    });
  },
  settings(req,res) {
    const s=requireAuth(req,res); if(!s)return;
    const settings=readDb().settings;
    send(res,200,{settings: s.role==="admin" ? settings : {
      truckCapacityLb:settings.truckCapacityLb,
      chargePerTruck:settings.chargePerTruck,
      quoteValidityDays:settings.quoteValidityDays
    }});
  },
  async saveSettings(req,res) {
    const s=requireAuth(req,res,"admin"); if(!s)return;

    try {
      // Finish any earlier queued persistence before creating this snapshot.
      await persistenceQueue;

      const body=await parseBody(req);
      const current=readDb();
      const updatedDb=JSON.parse(JSON.stringify(current));
      updatedDb.settings=validatePricingSettings(body,current.settings);
      updatedDb.settingsUpdatedAt=new Date().toISOString();
      updatedDb.settingsUpdatedBy=s.email;

      await writeDb(updatedDb);
      const storedSettings=await verifyPersistedSettings(updatedDb.settings);

      // Keep the server cache aligned with the values confirmed by Supabase.
      dbCache.settings={...storedSettings};
      dbCache.settingsUpdatedAt=updatedDb.settingsUpdatedAt;
      dbCache.settingsUpdatedBy=updatedDb.settingsUpdatedBy;

      send(res,200,{
        settings:{...storedSettings},
        savedAt:updatedDb.settingsUpdatedAt,
        savedBy:s.email
      });
    } catch(error) {
      send(res,error.status||500,{
        error:error.message||"Pricing could not be saved."
      });
    }
  },
  async estimate(req,res) {
    const s=requireAuth(req,res); if(!s)return;
    const b=await parseBody(req), db=readDb();
    send(res,200,calculateQuote(Array.isArray(b.lines)?b.lines:[],db.settings));
  },
  async uploadDrawing(req,res) {
    const s=requireAuth(req,res); if(!s)return;
    try {
      const filename=safeDrawingFilename(req.headers["x-filename"]);
      const extension=path.extname(filename).toLowerCase();
      if(!DRAWING_EXTENSIONS.has(extension)){
        return send(res,400,{error:"Allowed drawing formats: PDF, DWG, DXF, PNG, JPG, and TIFF."});
      }

      const contentLength=Number(req.headers["content-length"]||0);
      if(contentLength>MAX_DRAWING_BYTES){
        return send(res,413,{error:"Drawing exceeds the 50 MB file-size limit."});
      }

      const id=crypto.randomUUID();
      const objectName=`${s.id}/${id}${extension}`;
      const temporaryPath=path.join(TEMP_UPLOAD_DIR,`${id}${extension}.part`);
      const sizeBytes=await receiveUploadToFile(req,temporaryPath,MAX_DRAWING_BYTES);
      if(sizeBytes<=0){
        fs.rmSync(temporaryPath,{force:true});
        return send(res,400,{error:"The uploaded drawing is empty."});
      }

      const mimeType=String(req.headers["content-type"]||"application/octet-stream").slice(0,100);
      const fileBuffer=fs.readFileSync(temporaryPath);
      const {error:uploadError}=await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(objectName,fileBuffer,{
          contentType:mimeType,
          upsert:false,
          cacheControl:"3600"
        });
      fs.rmSync(temporaryPath,{force:true});
      if(uploadError){
        throw new Error(`Drawing storage upload failed: ${uploadError.message}`);
      }

      const db=readDb();
      const drawing={
        id,
        userId:s.id,
        originalName:filename,
        storedName:objectName,
        mimeType,
        sizeBytes,
        status:"pending",
        uploadedAt:new Date().toISOString()
      };
      db.drawings.push(drawing);
      await writeDb(db);
      send(res,201,{drawing:publicDrawing(drawing)});
    } catch(error) {
      send(res,error.status||500,{error:error.message||"Drawing upload failed."});
    }
  },
  listDraftDrawings(req,res) {
    const s=requireAuth(req,res); if(!s)return;
    const db=readDb();
    const drawings=db.drawings
      .filter(drawing=>drawing.userId===s.id&&drawing.status==="pending")
      .sort((a,b)=>String(a.uploadedAt).localeCompare(String(b.uploadedAt)))
      .map(publicDrawing);
    send(res,200,{drawings});
  },
  async deleteDrawing(req,res,id) {
    const s=requireAuth(req,res); if(!s)return;
    const db=readDb();
    const drawing=db.drawings.find(item=>item.id===id);
    if(!drawing)return send(res,404,{error:"Drawing not found."});
    if(s.role!=="admin"&&drawing.userId!==s.id)return send(res,403,{error:"Forbidden."});
    if(drawing.status!=="pending"){
      return send(res,409,{error:"Submitted quote drawings cannot be removed from this screen."});
    }

    const {error:removeError}=await supabase.storage
      .from(STORAGE_BUCKET)
      .remove([drawing.storedName]);
    if(removeError){
      return send(res,500,{error:`Could not remove drawing from storage: ${removeError.message}`});
    }

    db.drawings=db.drawings.filter(item=>item.id!==id);
    await writeDb(db);
    send(res,200,{ok:true});
  },
  async downloadDrawing(req,res,id) {
    const s=requireAuth(req,res); if(!s)return;
    const db=readDb();
    const drawing=db.drawings.find(item=>item.id===id);
    if(!drawing)return send(res,404,{error:"Drawing not found."});
    if(s.role!=="admin"&&drawing.userId!==s.id)return send(res,403,{error:"Forbidden."});
    return await sendDrawingDownload(res,drawing);
  },
  async submitQuote(req,res) {
    const s=requireAuth(req,res); if(!s)return;
    const b=await parseBody(req), db=readDb();
    if (!b.projectName || !b.jobAddress || !Array.isArray(b.lines) || !b.lines.length) return send(res,400,{error:"Project, job address, and at least one bar are required."});

    const drawingIds=[...new Set(Array.isArray(b.drawingIds)?b.drawingIds.map(String):[])];
    const selectedDrawings=[];
    for(const id of drawingIds){
      const drawing=db.drawings.find(item=>item.id===id);
      if(!drawing||drawing.userId!==s.id||drawing.status!=="pending"){
        return send(res,400,{error:"One or more selected structural drawings are unavailable."});
      }
      selectedDrawings.push(drawing);
    }

    const numberedLines=assignAutomaticBarMarks(b.lines);
    const calc=calculateQuote(numberedLines,db.settings);
    const quote={
      id:crypto.randomUUID(), quoteNumber:nextQuoteNumber(db.quotes),
      userId:s.id, company:s.company, contactEmail:s.email,
      projectName:b.projectName, jobAddress:b.jobAddress, requestedDate:b.requestedDate||"",
      notes:b.notes||"", status:"Submitted", submittedAt:new Date().toISOString(),
      settingsSnapshot:{...db.settings}, ...calc, adminNotes:"",
      drawings:selectedDrawings.map(publicDrawing),
      takeoffRequested:Boolean(b.takeoffRequested),
      takeoffStatus:Boolean(b.takeoffRequested)?"Requested":"Not Requested"
    };

    selectedDrawings.forEach(drawing=>{
      drawing.status="attached";
      drawing.quoteId=quote.id;
    });

    db.quotes.push(quote); await writeDb(db);
    send(res,201,{quote});
  },
  listQuotes(req,res) {
    const s=requireAuth(req,res); if(!s)return;
    const db=readDb();
    const quotes=s.role==="admin"?db.quotes:db.quotes.filter(q=>q.userId===s.id);
    send(res,200,{quotes:quotes.slice().reverse()});
  },
  async updateQuote(req,res,id) {
    const s=requireAuth(req,res,"admin"); if(!s)return;
    const b=await parseBody(req),db=readDb(),q=db.quotes.find(x=>x.id===id);
    if(!q)return send(res,404,{error:"Quote not found."});
    if(["Under Review","Approved","Rejected"].includes(b.status))q.status=b.status;
    if(b.adminNotes!==undefined)q.adminNotes=String(b.adminNotes);
    if(b.asa && typeof b.asa === "object"){
      q.asa = {
        ...defaultAsaFields(q),
        jobNumber: asciiText(b.asa.jobNumber ?? defaultAsaFields(q).jobNumber, 10),
        release: asciiText(b.asa.release ?? defaultAsaFields(q).release, 6),
        description: asciiText(b.asa.description ?? defaultAsaFields(q).description, 18),
        drawing: asciiText(b.asa.drawing ?? defaultAsaFields(q).drawing, 13),
        materialCode: asciiText(b.asa.materialCode ?? defaultAsaFields(q).materialCode, 6),
      };
    }
    q.reviewedAt=new Date().toISOString(); q.reviewedBy=s.email;
    await writeDb(db); send(res,200,{quote:q});
  },
  async deleteQuote(req,res,id) {
    const session=requireAuth(req,res,"admin"); if(!session)return;
    const db=readDb();
    const quote=db.quotes.find(item=>item.id===id);
    if(!quote)return send(res,404,{error:"Quote not found."});

    const quoteDrawingIds=new Set((quote.drawings||[]).map(item=>item.id));
    const attachedDrawings=db.drawings.filter(drawing=>
      drawing.quoteId===id || quoteDrawingIds.has(drawing.id)
    );
    const storageObjects=[...new Set(
      attachedDrawings.map(drawing=>drawing.storedName).filter(Boolean)
    )];

    if(storageObjects.length){
      const {error:storageError}=await supabase.storage
        .from(STORAGE_BUCKET)
        .remove(storageObjects);

      if(storageError){
        return send(res,500,{
          error:`Quote was not deleted because an attached drawing could not be removed: ${storageError.message}`
        });
      }
    }

    db.quotes=db.quotes.filter(item=>item.id!==id);
    const removedDrawingIds=new Set(attachedDrawings.map(drawing=>drawing.id));
    db.drawings=db.drawings.filter(drawing=>
      drawing.quoteId!==id && !removedDrawingIds.has(drawing.id)
    );

    await writeDb(db);

    send(res,200,{
      ok:true,
      deletedQuote:{
        id:quote.id,
        quoteNumber:quote.quoteNumber,
        projectName:quote.projectName
      },
      deletedDrawingCount:attachedDrawings.length,
      deletedBy:session.email
    });
  },
  exportAsa(req,res,id) {
    const s=requireAuth(req,res,"admin"); if(!s)return;
    const db=readDb(),q=db.quotes.find(x=>x.id===id);
    if(!q)return send(res,404,{error:"Quote not found."});
    if(q.status!=="Approved")return send(res,409,{error:"Quote must be approved before ASA export."});
    const config=defaultAsaFields(q);
    const filename=`${config.jobNumber || q.quoteNumber}_${config.release || "RELEASE"}.ASA`;
    return sendDownload(res,filename,generateAsaFile(q));
  }
};

const server=http.createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,`http://${req.headers.host}`);
    if(url.pathname==="/api/health"&&req.method==="GET"){
      const {error}=await supabase.from("app_state").select("id").eq("id","main").maybeSingle();
      return send(res,error?503:200,{
        ok:!error,
        database:error?"unavailable":"connected",
        storage:STORAGE_BUCKET?"configured":"unavailable"
      });
    }
    if(url.pathname==="/api/register"&&req.method==="POST")return api.register(req,res);
    if(url.pathname==="/api/login"&&req.method==="POST")return api.login(req,res);
    if(url.pathname==="/api/me"&&req.method==="GET")return api.me(req,res);
    if(url.pathname==="/api/admin-users"&&req.method==="GET"){
      return api.listAdminUsers(req,res);
    }
    if(url.pathname==="/api/admin-users"&&req.method==="POST"){
      return api.createAdminUser(req,res);
    }
    const adminPasswordMatch=url.pathname.match(/^\/api\/admin-users\/([^/]+)\/password$/);
    if(adminPasswordMatch&&req.method==="PATCH"){
      return api.updateAdminPassword(req,res,adminPasswordMatch[1]);
    }
    const adminAccessMatch=url.pathname.match(/^\/api\/admin-users\/([^/]+)\/access$/);
    if(adminAccessMatch&&req.method==="DELETE"){
      return api.removeAdminAccess(req,res,adminAccessMatch[1]);
    }
    const promoteAdminMatch=url.pathname.match(/^\/api\/accounts\/([^/]+)\/promote-admin$/);
    if(promoteAdminMatch&&req.method==="POST"){
      return api.promoteAccountToAdmin(req,res,promoteAdminMatch[1]);
    }
    if(url.pathname==="/api/accounts"&&req.method==="GET")return api.listAccounts(req,res);
    const accountPasswordMatch=url.pathname.match(/^\/api\/accounts\/([^/]+)\/password$/);
    if(accountPasswordMatch&&req.method==="PATCH"){
      return api.updateAccountPassword(req,res,accountPasswordMatch[1]);
    }
    const accountStatusMatch=url.pathname.match(/^\/api\/accounts\/([^/]+)\/status$/);
    if(accountStatusMatch&&req.method==="PATCH"){
      return api.updateAccountStatus(req,res,accountStatusMatch[1]);
    }
    const accountDeleteMatch=url.pathname.match(/^\/api\/accounts\/([^/]+)$/);
    if(accountDeleteMatch&&req.method==="DELETE"){
      return api.deleteAccount(req,res,accountDeleteMatch[1]);
    }
    if(url.pathname==="/api/settings"&&req.method==="GET")return api.settings(req,res);
    if(url.pathname==="/api/settings"&&req.method==="PUT")return api.saveSettings(req,res);
    if(url.pathname==="/api/estimate"&&req.method==="POST")return api.estimate(req,res);
    if(url.pathname==="/api/drawings"&&req.method==="POST")return api.uploadDrawing(req,res);
    if(url.pathname==="/api/drawings"&&req.method==="GET")return api.listDraftDrawings(req,res);
    const drawingDownloadMatch=url.pathname.match(/^\/api\/drawings\/([^/]+)\/download$/);
    if(drawingDownloadMatch&&req.method==="GET")return api.downloadDrawing(req,res,drawingDownloadMatch[1]);
    const drawingMatch=url.pathname.match(/^\/api\/drawings\/([^/]+)$/);
    if(drawingMatch&&req.method==="DELETE")return api.deleteDrawing(req,res,drawingMatch[1]);
    if(url.pathname==="/api/quotes"&&req.method==="POST")return api.submitQuote(req,res);
    if(url.pathname==="/api/quotes"&&req.method==="GET")return api.listQuotes(req,res);
    const exportMatch=url.pathname.match(/^\/api\/quotes\/([^/]+)\/export-asa$/);
    if(exportMatch&&req.method==="GET")return api.exportAsa(req,res,exportMatch[1]);
    const m=url.pathname.match(/^\/api\/quotes\/([^/]+)$/);
    if(m&&req.method==="PATCH")return api.updateQuote(req,res,m[1]);
    if(m&&req.method==="DELETE")return api.deleteQuote(req,res,m[1]);
    let filePath=path.join(PUBLIC,url.pathname==="/"? "index.html":url.pathname);
    if(!filePath.startsWith(PUBLIC))return send(res,403,"Forbidden","text/plain");
    if(!fs.existsSync(filePath)||fs.statSync(filePath).isDirectory())filePath=path.join(PUBLIC,"index.html");
    const ext=path.extname(filePath);
    const types={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"application/javascript; charset=utf-8",".svg":"image/svg+xml",".png":"image/png",".jpg":"image/jpeg",".jpeg":"image/jpeg",".webp":"image/webp"};
    send(res,200,fs.readFileSync(filePath),types[ext]||"application/octet-stream");
  }catch(e){send(res,500,{error:e.message||"Server error"});}
});
async function startServer(){
  await initializeDatabase();
  server.listen(PORT,"0.0.0.0",()=>{
    console.log(`Steel Response Portal running on port ${PORT}`);
  });
}
startServer().catch(error=>{
  console.error("Portal startup failed:",error);
  process.exit(1);
});
