const express = require("express");
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const archiver = require("archiver");

const app = express();
const PORT = Number(process.env.PORT || 3000);
const STEAMCMD = process.env.STEAMCMD || (process.platform === "win32" ? "steamcmd.exe" : "steamcmd");
app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public")));

function getItemId(value) {
  const input = String(value || "").trim();
  if (/^\d+$/.test(input)) return input;
  try {
    const parsed = new URL(input);
    if (!/(^|\.)steamcommunity\.com$/i.test(parsed.hostname)) return null;
    return parsed.searchParams.get("id");
  } catch { return null; }
}

app.post("/download", async (req, res) => {
  const itemId = getItemId(req.body.url);
  const appId = String(req.body.appid || "").trim();
  if (!itemId || !/^\d+$/.test(itemId)) return res.status(400).json({ error: "Enter a valid Steam Workshop URL or numeric item ID." });
  if (!/^\d+$/.test(appId)) return res.status(400).json({ error: "Enter a numeric Steam App ID." });

  const temp = await fs.promises.mkdtemp(path.join(os.tmpdir(), "workshop-"));
  const downloadDir = path.join(temp, "downloads");
  await fs.promises.mkdir(downloadDir);
  const args = ["+force_install_dir", downloadDir, "+login", "anonymous", "+workshop_download_item", appId, itemId, "validate", "+quit"];

  try {
    await new Promise((resolve, reject) => {
      const child = spawn(STEAMCMD, args, { windowsHide: true });
      let output = "";
      child.stdout.on("data", d => output += d.toString());
      child.stderr.on("data", d => output += d.toString());
      child.on("error", reject);
      child.on("close", code => code === 0 ? resolve() : reject(new Error(output.slice(-1800) || "SteamCMD failed.")));
    });

    const itemDir = path.join(downloadDir, "steamapps", "workshop", "content", appId, itemId);
    if (!fs.existsSync(itemDir)) throw new Error("Workshop files were not found. Check the App ID, item ID, and whether the item is publicly downloadable.");

    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", `attachment; filename="workshop-${itemId}.zip"`);
    const archive = archiver("zip", { zlib: { level: 6 } });
    archive.on("error", err => { if (!res.headersSent) res.status(500); res.end(); });
    res.on("close", () => fs.promises.rm(temp, { recursive: true, force: true }).catch(() => {}));
    archive.directory(itemDir, false);
    archive.pipe(res);
    await archive.finalize();
  } catch (err) {
    await fs.promises.rm(temp, { recursive: true, force: true }).catch(() => {});
    if (!res.headersSent) res.status(500).json({ error: err.message || "Download failed. Make sure SteamCMD is installed." });
  }
});

app.listen(PORT, "0.0.0.0", () => console.log(`Workshop ZIP Downloader running on port ${PORT}`));