import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "150mb" }));
app.use(express.urlencoded({ limit: "150mb", extended: true }));

const DATA_DIR = path.join(process.cwd(), "data");
const UPLOADS_DIR = path.join(DATA_DIR, "uploads");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const PURCHASES_FILE = path.join(DATA_DIR, "purchases.json");
const REVIEWS_FILE = path.join(DATA_DIR, "reviews.json");
const ANNOUNCEMENTS_FILE = path.join(DATA_DIR, "announcements.json");
const ADMIN_CHAT_FILE = path.join(DATA_DIR, "admin_chat.json");
const COMMAND_LOGS_FILE = path.join(DATA_DIR, "command_logs.json");
const SETTINGS_FILE = path.join(DATA_DIR, "settings.json");

// Ensure data and uploads directories exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function readSettings() {
  const defaultSettings = {
    webhookTutorialVideoUrl: "https://www.youtube.com/watch?v=fKksxz2Gdnc",
  };
  if (!fs.existsSync(SETTINGS_FILE)) {
    try {
      fs.writeFileSync(SETTINGS_FILE, JSON.stringify(defaultSettings, null, 2), "utf-8");
    } catch (e) {}
    return defaultSettings;
  }
  try {
    const raw = fs.readFileSync(SETTINGS_FILE, "utf-8");
    return { ...defaultSettings, ...JSON.parse(raw) };
  } catch (e) {
    console.error("Error reading settings file:", e);
    return defaultSettings;
  }
}

function writeSettings(settings: any) {
  try {
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2), "utf-8");
  } catch (e) {
    console.error("Error writing settings file:", e);
  }
}

// Helpers for reading/writing JSON files securely
function readUsers() {
  if (!fs.existsSync(USERS_FILE)) return [];
  try {
    const raw = fs.readFileSync(USERS_FILE, "utf-8");
    const users = JSON.parse(raw);
    if (Array.isArray(users)) {
      // Ensure owner accounts always retain owner flag
      return users.map((u: any) => {
        if (!u.isGuest && u.email && (u.email.toLowerCase().trim() === "leofrias7754366@gmail.com" || (u.name && u.name.toLowerCase().includes("axelto1122")))) {
          return { ...u, isOwner: true, isAdmin: true };
        }
        return u;
      });
    }
    return [];
  } catch (e) {
    console.error("Error reading users file:", e);
    return [];
  }
}

function writeUsers(users: any[]) {
  try {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), "utf-8");
  } catch (e) {
    console.error("Error writing users file:", e);
  }
}

function readPurchases() {
  if (!fs.existsSync(PURCHASES_FILE)) return [];
  try {
    const raw = fs.readFileSync(PURCHASES_FILE, "utf-8");
    return JSON.parse(raw);
  } catch (e) {
    console.error("Error reading purchases file:", e);
    return [];
  }
}

function writePurchases(purchases: any[]) {
  try {
    fs.writeFileSync(PURCHASES_FILE, JSON.stringify(purchases, null, 2), "utf-8");
  } catch (e) {
    console.error("Error writing purchases file:", e);
  }
}

function readReviews() {
  if (!fs.existsSync(REVIEWS_FILE)) {
    const defaultReviews = [
      {
        id: "1",
        userKey: "user_axelto1122",
        userName: "Axelto1122",
        userBadge: "Owner 👑",
        rating: 10,
        comment: "⭐ ¡Bienvenidos a Dinastia Store! Todos los beneficios SPLINTER y SPLINTER ETERNAL se entregan al instante abriendo ticket en Discord.",
        timestamp: "2026-08-06T04:50:21.321Z",
      }
    ];
    writeReviews(defaultReviews);
    return defaultReviews;
  }
  try {
    const raw = fs.readFileSync(REVIEWS_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return parsed;
  } catch (e) {
    console.error("Error reading reviews file:", e);
    return [];
  }
}

function writeReviews(reviews: any[]) {
  try {
    fs.writeFileSync(REVIEWS_FILE, JSON.stringify(reviews, null, 2), "utf-8");
  } catch (e) {
    console.error("Error writing reviews file:", e);
  }
}

function readAnnouncements() {
  if (!fs.existsSync(ANNOUNCEMENTS_FILE)) {
    const defaultAnnouncements = [
      {
        id: "1",
        author: "Axelto1122 (Owner 👑)",
        message: "📢 ¡Bienvenidos al Chat de Anuncios Oficiales de Dinastia Store! Todos los beneficios SPLINTER y SPLINTER ETERNAL se otorgan abriendo ticket en Discord.",
        timestamp: new Date().toISOString(),
      }
    ];
    writeAnnouncements(defaultAnnouncements);
    return defaultAnnouncements;
  }
  try {
    const raw = fs.readFileSync(ANNOUNCEMENTS_FILE, "utf-8");
    return JSON.parse(raw);
  } catch (e) {
    console.error("Error reading announcements file:", e);
    return [];
  }
}

function writeAnnouncements(announcements: any[]) {
  try {
    fs.writeFileSync(ANNOUNCEMENTS_FILE, JSON.stringify(announcements, null, 2), "utf-8");
  } catch (e) {
    console.error("Error writing announcements file:", e);
  }
}

function readAdminChat() {
  if (!fs.existsSync(ADMIN_CHAT_FILE)) {
    const defaultMessages = [
      {
        id: "1",
        author: "Axelto1122",
        badge: "👑 OWNER",
        message: "🛡️ Chat Exclusivo de Admins & Owner activado. Aquí la administración puede comunicarse en privado.",
        timestamp: new Date().toISOString(),
      }
    ];
    writeAdminChat(defaultMessages);
    return defaultMessages;
  }
  try {
    const raw = fs.readFileSync(ADMIN_CHAT_FILE, "utf-8");
    return JSON.parse(raw);
  } catch (e) {
    console.error("Error reading admin chat file:", e);
    return [];
  }
}

function writeAdminChat(messages: any[]) {
  try {
    fs.writeFileSync(ADMIN_CHAT_FILE, JSON.stringify(messages, null, 2), "utf-8");
  } catch (e) {
    console.error("Error writing admin chat file:", e);
  }
}

function readCommandLogs() {
  if (!fs.existsSync(COMMAND_LOGS_FILE)) {
    const defaultLogs = [
      {
        id: "1",
        text: "Consola de Comandos (Owner) inicializada y guardada en servidor. Usa /admin dar <email> o administra los usuarios abajo.",
        type: "info",
        time: new Date().toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
      }
    ];
    writeCommandLogs(defaultLogs);
    return defaultLogs;
  }
  try {
    const raw = fs.readFileSync(COMMAND_LOGS_FILE, "utf-8");
    return JSON.parse(raw);
  } catch (e) {
    console.error("Error reading command logs file:", e);
    return [];
  }
}

function writeCommandLogs(logs: any[]) {
  try {
    fs.writeFileSync(COMMAND_LOGS_FILE, JSON.stringify(logs, null, 2), "utf-8");
  } catch (e) {
    console.error("Error writing command logs file:", e);
  }
}

// API Routes
app.get("/api/users", (req, res) => {
  res.json(readUsers());
});

app.post("/api/users", (req, res) => {
  const newUser = req.body;
  if (!newUser) {
    res.status(400).json({ error: "Datos de usuario inválidos" });
    return;
  }

  const users = readUsers();

  if (newUser.isGuest) {
    const idx = users.findIndex(
      (u: any) =>
        u.isGuest &&
        u.discordNick === newUser.discordNick &&
        u.gameNick === newUser.gameNick
    );
    if (idx >= 0) {
      users[idx] = {
        ...users[idx],
        ...newUser,
        isOwner: users[idx].isOwner || newUser.isOwner || false,
        isAdmin: newUser.isAdmin !== undefined ? newUser.isAdmin : (users[idx].isAdmin || false),
      };
    } else {
      users.push(newUser);
    }
  } else if (newUser.email) {
    const cleanEmail = newUser.email.toLowerCase().trim();
    const idx = users.findIndex(
      (u: any) => !u.isGuest && u.email && u.email.toLowerCase().trim() === cleanEmail
    );
    if (idx >= 0) {
      users[idx] = {
        ...users[idx],
        ...newUser,
        isOwner: users[idx].isOwner || newUser.isOwner || (cleanEmail === "leofrias7754366@gmail.com"),
        isAdmin: newUser.isAdmin !== undefined ? newUser.isAdmin : (users[idx].isAdmin || false),
      };
    } else {
      users.push({
        ...newUser,
        isOwner: newUser.isOwner || (cleanEmail === "leofrias7754366@gmail.com"),
      });
    }
  } else {
    users.push(newUser);
  }

  writeUsers(users);
  res.json({ success: true, users });
});

app.get("/api/purchases", (req, res) => {
  res.json(readPurchases());
});

app.post("/api/purchases", (req, res) => {
  const newPurchase = req.body;
  if (!newPurchase) {
    res.status(400).json({ error: "Datos de compra inválidos" });
    return;
  }

  const purchases = readPurchases();
  purchases.unshift(newPurchase);
  writePurchases(purchases);
  res.json({ success: true, purchases });
});

app.delete("/api/purchases/:id", (req, res) => {
  const { id } = req.params;
  let purchases = readPurchases();
  purchases = purchases.filter((p: any) => p.id !== id);
  writePurchases(purchases);
  res.json({ success: true, purchases });
});

app.delete("/api/purchases", (req, res) => {
  writePurchases([]);
  res.json({ success: true, purchases: [] });
});

app.get("/api/reviews", (req, res) => {
  res.json(readReviews());
});

app.post("/api/reviews", (req, res) => {
  const { userKey, userName, userBadge, rating, comment } = req.body;

  if (!userKey || !rating || !comment || typeof comment !== "string" || comment.trim() === "") {
    res.status(400).json({ error: "Todos los campos (estrellas 1-10 y comentario) son obligatorios." });
    return;
  }

  const numericRating = Number(rating);
  if (isNaN(numericRating) || numericRating < 1 || numericRating > 10) {
    res.status(400).json({ error: "La calificación debe ser de 1 a 10 estrellas." });
    return;
  }

  const reviews = readReviews();
  const existingIndex = reviews.findIndex((r: any) => r.userKey === userKey);

  if (existingIndex >= 0) {
    res.status(400).json({ error: "Ya has enviado una calificación previamente con tu usuario registrado." });
    return;
  }

  const newReview = {
    id: Date.now().toString(),
    userKey,
    userName: userName || "Usuario",
    userBadge: userBadge || "Membro",
    rating: numericRating,
    comment: comment.trim(),
    timestamp: new Date().toISOString(),
  };

  reviews.unshift(newReview);
  writeReviews(reviews);

  res.json({ success: true, reviews, review: newReview });
});

app.get("/api/announcements", (req, res) => {
  res.json(readAnnouncements());
});

app.post("/api/announcements", (req, res) => {
  const { author, message } = req.body;

  if (!message || typeof message !== "string" || message.trim() === "") {
    res.status(400).json({ error: "El anuncio no puede estar vacío." });
    return;
  }

  const announcements = readAnnouncements();
  const newAnnouncement = {
    id: Date.now().toString(),
    author: author || "Axelto1122 (Owner 👑)",
    message: message.trim(),
    timestamp: new Date().toISOString(),
  };

  announcements.unshift(newAnnouncement);
  writeAnnouncements(announcements);

  res.json({ success: true, announcements, announcement: newAnnouncement });
});

app.get("/api/admin-chat", (req, res) => {
  res.json(readAdminChat());
});

app.post("/api/admin-chat", (req, res) => {
  const { author, badge, message } = req.body;

  if (!message || typeof message !== "string" || message.trim() === "") {
    res.status(400).json({ error: "El mensaje no puede estar vacío." });
    return;
  }

  const messages = readAdminChat();
  const newMessage = {
    id: Date.now().toString(),
    author: author || "Admin",
    badge: badge || "🛡️ ADMIN",
    message: message.trim(),
    timestamp: new Date().toISOString(),
  };

  messages.push(newMessage);
  writeAdminChat(messages);

  res.json({ success: true, messages, messageItem: newMessage });
});

app.get("/api/command-logs", (req, res) => {
  res.json(readCommandLogs());
});

app.post("/api/command-logs", (req, res) => {
  const newLog = req.body;
  if (!newLog || !newLog.text) {
    res.status(400).json({ error: "Log inválido" });
    return;
  }

  const logs = readCommandLogs();
  logs.push(newLog);
  writeCommandLogs(logs);

  res.json({ success: true, logs, log: newLog });
});

app.delete("/api/command-logs", (req, res) => {
  writeCommandLogs([]);
  res.json({ success: true, logs: [] });
});

app.get("/api/settings", (req, res) => {
  res.json(readSettings());
});

app.post("/api/settings", (req, res) => {
  const newSettings = req.body;
  if (!newSettings || typeof newSettings !== "object") {
    res.status(400).json({ error: "Configuración inválida" });
    return;
  }
  const current = readSettings();
  const updated = { ...current, ...newSettings };
  writeSettings(updated);
  res.json({ success: true, settings: updated });
});

// Video Binary Stream Upload endpoint (High performance, supports any video file size)
app.post("/api/upload-tutorial-video-binary", (req, res) => {
  try {
    const rawFileName = decodeURIComponent((req.headers["x-file-name"] as string) || "tutorial_webhook.mp4");
    const mimeType = (req.headers["content-type"] as string) || "video/mp4";
    const ext = path.extname(rawFileName) || ".mp4";
    const savedFileName = `tutorial_webhook_video${ext}`;
    const filePath = path.join(UPLOADS_DIR, savedFileName);

    const writeStream = fs.createWriteStream(filePath);
    req.pipe(writeStream);

    writeStream.on("finish", () => {
      try {
        const stats = fs.statSync(filePath);
        const metaFile = path.join(UPLOADS_DIR, "tutorial_video_meta.json");
        fs.writeFileSync(
          metaFile,
          JSON.stringify(
            {
              fileName: rawFileName,
              savedFileName,
              mimeType,
              uploadedAt: new Date().toISOString(),
              size: stats.size,
            },
            null,
            2
          )
        );

        const videoUrl = `/api/tutorial-video?t=${Date.now()}`;
        const current = readSettings();
        const updated = { ...current, webhookTutorialVideoUrl: videoUrl, webhookTutorialVideoFileName: rawFileName };
        writeSettings(updated);

        res.json({
          success: true,
          url: videoUrl,
          fileName: rawFileName,
          size: stats.size,
          settings: updated,
        });
      } catch (e: any) {
        console.error("Error finalizing binary upload:", e);
        res.status(500).json({ error: "Error al registrar metadatos: " + e.message });
      }
    });

    writeStream.on("error", (err) => {
      console.error("Error writing video stream:", err);
      res.status(500).json({ error: "Error al escribir el archivo: " + err.message });
    });
  } catch (error: any) {
    console.error("Error en upload binario:", error);
    res.status(500).json({ error: "Error al subir video: " + error.message });
  }
});

// Video Upload endpoint for Tutorial Webhook (Base64 fallback)
app.post("/api/upload-tutorial-video", (req, res) => {
  try {
    const { videoBase64, fileName, mimeType } = req.body;
    if (!videoBase64) {
      res.status(400).json({ error: "No se recibió el archivo de video." });
      return;
    }

    // Extract base64 data
    const matches = videoBase64.match(/^data:([A-Za-z0-9-+/]+);base64,(.+)$/);
    const dataBuffer = matches
      ? Buffer.from(matches[2], "base64")
      : Buffer.from(videoBase64, "base64");

    const ext = fileName ? path.extname(fileName) || ".mp4" : ".mp4";
    const savedFileName = `tutorial_webhook_video${ext}`;
    const filePath = path.join(UPLOADS_DIR, savedFileName);

    fs.writeFileSync(filePath, dataBuffer);

    // Save video metadata
    const metaFile = path.join(UPLOADS_DIR, "tutorial_video_meta.json");
    fs.writeFileSync(
      metaFile,
      JSON.stringify(
        {
          fileName: fileName || "tutorial_webhook.mp4",
          savedFileName,
          mimeType: mimeType || "video/mp4",
          uploadedAt: new Date().toISOString(),
          size: dataBuffer.length,
        },
        null,
        2
      )
    );

    const videoUrl = `/api/tutorial-video?t=${Date.now()}`;
    const current = readSettings();
    const updated = { ...current, webhookTutorialVideoUrl: videoUrl, webhookTutorialVideoFileName: fileName || "tutorial_webhook.mp4" };
    writeSettings(updated);

    res.json({
      success: true,
      url: videoUrl,
      fileName: fileName || "tutorial_webhook.mp4",
      size: dataBuffer.length,
      settings: updated,
    });
  } catch (error: any) {
    console.error("Error al subir video:", error);
    res.status(500).json({ error: "Error al guardar el video: " + error.message });
  }
});

// Video Streaming endpoint with HTTP Range Request support
app.get("/api/tutorial-video", (req, res) => {
  try {
    const metaFile = path.join(UPLOADS_DIR, "tutorial_video_meta.json");
    let videoFileName = "tutorial_webhook_video.mp4";
    let mimeType = "video/mp4";

    if (fs.existsSync(metaFile)) {
      try {
        const meta = JSON.parse(fs.readFileSync(metaFile, "utf-8"));
        if (meta.savedFileName) videoFileName = meta.savedFileName;
        if (meta.mimeType) mimeType = meta.mimeType;
      } catch (e) {}
    }

    const videoPath = path.join(UPLOADS_DIR, videoFileName);
    if (!fs.existsSync(videoPath)) {
      res.status(404).send("Video tutorial no encontrado");
      return;
    }

    const stat = fs.statSync(videoPath);
    const fileSize = stat.size;
    const range = req.headers.range;

    if (range) {
      const parts = range.replace(/bytes=/, "").split("-");
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunksize = end - start + 1;
      const file = fs.createReadStream(videoPath, { start, end });
      const head = {
        "Content-Range": `bytes ${start}-${end}/${fileSize}`,
        "Accept-Ranges": "bytes",
        "Content-Length": chunksize,
        "Content-Type": mimeType,
      };
      res.writeHead(206, head);
      file.pipe(res);
    } else {
      const head = {
        "Content-Length": fileSize,
        "Content-Type": mimeType,
        "Accept-Ranges": "bytes",
      };
      res.writeHead(200, head);
      fs.createReadStream(videoPath).pipe(res);
    }
  } catch (err: any) {
    console.error("Error streaming video:", err);
    res.status(500).send("Error al reproducir video");
  }
});

// Delete Tutorial Video endpoint (Owner / Admin)
app.post("/api/delete-tutorial-video", (req, res) => {
  try {
    const metaFile = path.join(UPLOADS_DIR, "tutorial_video_meta.json");
    if (fs.existsSync(metaFile)) {
      try {
        const meta = JSON.parse(fs.readFileSync(metaFile, "utf-8"));
        if (meta.savedFileName) {
          const vPath = path.join(UPLOADS_DIR, meta.savedFileName);
          if (fs.existsSync(vPath)) {
            fs.unlinkSync(vPath);
          }
        }
        fs.unlinkSync(metaFile);
      } catch (e) {}
    }

    const current = readSettings();
    const updated = { ...current, webhookTutorialVideoUrl: "", webhookTutorialVideoFileName: "" };
    writeSettings(updated);

    res.json({ success: true, settings: updated });
  } catch (err: any) {
    console.error("Error al eliminar video:", err);
    res.status(500).json({ error: "Error al eliminar video: " + err.message });
  }
});

async function startServer() {
  const publicPath = path.join(process.cwd(), "public");
  if (fs.existsSync(publicPath)) {
    app.use(express.static(publicPath));
  }

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Dinastia Store Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
