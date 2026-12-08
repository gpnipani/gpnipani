const { onCall, HttpsError } = require("firebase-functions/v2/https");
const admin = require("firebase-admin");
const crypto = require("crypto");

if (!admin.apps.length) {
  admin.initializeApp();
}

const UNIFORM_TRACK_ERROR = "नोंद आढळली नाही किंवा मोबाईल क्रमांक जुळत नाही. कृपया माहिती तपासून पुन्हा प्रयत्न करा.";

async function enforceServerRateLimit(bucketKey, maxPerMinute) {
  const ref = admin.database().ref(`rateLimits/${bucketKey}`);
  const snap = await ref.once("value");
  const cur = snap.val() || { count: 0, windowStart: Date.now() };
  const now = Date.now();
  if (now - cur.windowStart < 60000) {
    if (cur.count >= maxPerMinute) {
      throw new HttpsError("resource-exhausted", "खूप जास्त विनंत्या पाठवल्या गेल्या आहेत. कृपया १ मिनिटानंतर प्रयत्न करा.");
    }
    await ref.set({ count: cur.count + 1, windowStart: cur.windowStart });
  } else {
    await ref.set({ count: 1, windowStart: now });
  }
}

exports.getCloudinaryUploadSignature = onCall(
  { region: "asia-south1", enforceAppCheck: true },
  async (request) => {
    const caller = (request.auth && request.auth.uid) || "anon";
    await enforceServerRateLimit(`upload_${caller}`, 6);

    const timestamp = Math.round(Date.now() / 1000);
    const folder = "gp_private_docs";
    const type = "authenticated";
    const paramsToSign = `folder=${folder}&timestamp=${timestamp}&type=${type}`;
    const signature = crypto
      .createHash("sha1")
      .update(paramsToSign + (process.env.CLOUDINARY_API_SECRET || ""))
      .digest("hex");

    return {
      timestamp,
      signature,
      folder,
      type,
      apiKey: process.env.CLOUDINARY_API_KEY || ""
    };
  }
);

exports.trackCitizenRequest = onCall(
  { region: "asia-south1", enforceAppCheck: true },
  async (request) => {
    const trackingId = String(request.data?.trackingId || "").trim().toUpperCase();
    const phone = String(request.data?.phone || "").replace(/\D/g, "");

    if (!trackingId || phone.length !== 10) {
      return { found: false, message: UNIFORM_TRACK_ERROR };
    }

    await enforceServerRateLimit(`track_${phone}`, 10);

    const snap = await admin.database().ref("grampanchayatPortal/requests").once("value");
    const raw = snap.val() || [];
    const items = Array.isArray(raw) ? raw : Object.values(raw);

    const match = items.find(
      (r) =>
        String(r.trackingId || "").trim().toUpperCase() === trackingId &&
        String(r.phone || "").replace(/\D/g, "") === phone
    );

    if (!match) {
      return { found: false, message: UNIFORM_TRACK_ERROR };
    }

    return {
      found: true,
      trackingId: match.trackingId,
      type: match.type,
      subject: match.subject,
      date: match.date,
      status: match.status || "प्रलंबित",
      actionNote: match.actionNote || ""
    };
  }
);
