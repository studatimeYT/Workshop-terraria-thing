# Workshop ZIP Downloader

A mobile-friendly web interface for downloading public Steam Workshop items as ZIP files.

## Requirements
- Node.js 18+
- SteamCMD installed on the computer/server running this app
- Internet connection

## Start it
1. Install Node.js and SteamCMD.
2. Download this repository.
3. Open a terminal in the project folder.
4. Run:

   ```sh
   npm install
   npm start
   ```

5. Open http://localhost:3000.

If SteamCMD is not on your PATH, set the `STEAMCMD` environment variable to its full executable path.

## Use it from Android
Keep the computer and phone on the same Wi-Fi. Find the computer's local IP address and open `http://YOUR-PC-IP:3000` on your phone. The computer must stay on while the download runs. Windows Firewall may ask you to allow Node.js on a private network.

## Example
Terraria's Steam App ID is `105600`. Paste a Terraria Workshop URL and enter `105600`.

## Important
GitHub Pages cannot run SteamCMD or this Node.js backend. This repository is the app's source code; it must run on a computer or a compatible server. Only public items available through anonymous SteamCMD downloads are supported. It does not bypass private, removed, paid, or access-restricted content.