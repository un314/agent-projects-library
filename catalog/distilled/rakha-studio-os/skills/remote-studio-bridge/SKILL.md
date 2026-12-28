---
name: remote-studio-bridge
description: "Set up, connect, or operate Remote Studio Bridge so any secondary client machine (PC A, PC C, PC D on Windows/macOS/Linux) can run Codex or Antigravity tasks directly against a primary Host workstation's local files, GPU, DaVinci Resolve, After Effects, Blender, and ffmpeg without moving heavy media or sharing AI logins."
---

# Remote Studio Bridge

Use this skill whenever the user wants to:
- Connect a new client machine (**PC A / PC C / PC D**) to their primary editing/dev **Host PC**.
- Bootstrap, restart, or switch transport (`cloudflare` vs `tailscale`) on the **Host PC**.
- Hand off a heavy local creative/video/3D project across multiple machines or AI accounts when one account hits its usage limit.

## 1. Security Non-Negotiables
- **Never commit or share secrets publicly:** `secret_token.txt`, `CONNECT_CLIENT.txt`, `current_tunnel_url.txt`, and `*.log` are strictly local and `.gitignore`d. Never paste a real Bearer token into tracked repo files, public issues, or exported briefs.
- **Localhost bind only:** `remote-studio-bridge/server.py` binds strictly to `127.0.0.1:8765` and requires a 256-bit Bearer token on every remote request. Expose it ONLY via Cloudflare HTTPS Tunnel (`trycloudflare.com`) or private Tailscale Serve (`*.ts.net`).
- **Rotate if leaked:** To revoke all existing clients, delete `remote-studio-bridge/secret_token.txt` on the Host PC and re-run `host/start-bridge.ps1` (generates a fresh 256-bit token).

## 2. Host PC Setup (Primary Editing / GPU Workstation)
1. **First-time setup (Windows PowerShell):**
   ```powershell
   cd remote-studio-bridge
   powershell -ExecutionPolicy Bypass -File .\host\setup-host.ps1
   ```
   - Creates `.venv`, installs `requirements.txt`, downloads official `cloudflared.exe` into `bin/`, creates a 256-bit `secret_token.txt`, registers user-level background Scheduled Tasks, and generates local-only `CONNECT_CLIENT.txt`.
2. **Switch to permanent Tailscale HTTPS URL (optional, no changing subdomain on reboot):**
   ```powershell
   .\host\start-bridge.ps1 -Transport tailscale
   ```
3. **Daily restart / stop:**
   - Start/refresh: double-click `host\Aktifkan-Bridge.bat` or run `.\host\start-bridge.ps1`.
   - Stop cleanly: `.\host\stop-bridge.ps1`.

## 3. Client PC Setup (PC A, PC C, PC D — Windows, macOS, or Linux)
Ask the user only for the Host's **live MCP URL** and **Bearer token** (from the Host's local `CONNECT_CLIENT.txt`). Do NOT ask for credentials to the Host OS or AI accounts.

- **Windows Client (PowerShell):**
  ```powershell
  powershell -ExecutionPolicy Bypass -File .\remote-studio-bridge\client\connect-codex.ps1 -Url "https://<host-url>/mcp" -Token "<token>" -ServerName "studio-host"
  ```
- **macOS / Linux Client (bash):**
  ```bash
  ./remote-studio-bridge/client/connect-codex.sh --url "https://<host-url>/mcp" --token "<token>" --server-name "studio-host"
  ```
  *(Pass `-ServerName` / `--server-name` if the user prefers a specific MCP alias such as `pc-b-studio`.)*
- After updating `~/.codex/config.toml` (auto-backed up to `config.toml.bak`) and confirming `/health` returns `{"status":"ok","hostname":"..."}`, instruct the user to **restart Codex Desktop / CLI**, then run `host_system_info` on Turn 1 to verify drives, GPU, and installed editing apps.

## 4. Operating Remotely on the Host PC
- Always inspect Host state via the bridge MCP tools (`host_system_info`, `list_directory`, `path_info`, `read_text_file`, `write_text_file`, `edit_text_file`, `search_in_files`, `run_powershell`, `view_image_file`) — never assume Host paths exist on the client PC.
- **Visual QA over the bridge:** Render previews/contact sheets to a scratch folder on the Host PC and inspect them directly using `view_image_file` before reporting visual work complete.
- **Non-destructive creative edits:** Back up timelines (`.drt`) or project files before automated edits, keep original footage untouched, and never overwrite a file currently locked by DaVinci Resolve or After Effects (render versioned outputs such as `*_v2.mov`).

## 5. Multi-PC Quota-Limit Handoff (PC A -> PC C -> PC D)
When one client account nears its usage limit and the user wants to continue on another PC:
1. Ensure all local work on the Host PC is saved cleanly (Resolve project saved + `.drt` backup, scripts saved to a clear Host folder).
2. Confirm the Host bridge `/health` is live (if Cloudflare Tunnel dropped, re-run `start-bridge.ps1` on Host).
3. Produce a paste-ready brief following `handoff-spec` containing:
   - Exact **Host absolute paths** (project folder, source media, already-extracted research/contact sheets so the next PC skips redundant extraction).
   - Locked creative/technical decisions and already-completed milestones.
   - Exact next steps and objective verification gates — **with zero Bearer tokens or personal secrets inside the handoff prompt**.
