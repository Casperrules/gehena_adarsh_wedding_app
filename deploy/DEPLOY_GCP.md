# Deploying to a GCP VM with HTTPS for `purrfectlyadhena.com` (Cloudflare)

## 1. Create a GCP Compute Engine VM
- **Machine type**: `e2-micro` (free-tier eligible) or `e2-small`
- **OS**: Ubuntu 24.04 LTS or Debian 12
- **Firewall**: Check BOTH **Allow HTTP traffic** (port 80) and **Allow HTTPS traffic** (port 443).
- *(Recommended)* Reserve a **Static External IP** in **VPC Network → IP addresses** so your Cloudflare DNS record never breaks if the VM restarts.

## 2. Copy the Project to Your GCP VM
```bash
gcloud compute scp --recurse /Users/adarshdubey/Downloads/wedding/e_invites_ YOUR_VM_NAME:~/wedding-app --zone=YOUR_ZONE
```
*(Or `git clone` your repo into `~/wedding-app` on the VM.)*

## 3. Point `purrfectlyadhena.com` in Cloudflare DNS
In **Cloudflare Dashboard → `purrfectlyadhena.com` → DNS → Records**, add:

| Type | Name | Content (IPv4) | Proxy Status |
| :--- | :--- | :--- | :--- |
| `A` | `@` | `<YOUR_GCP_VM_EXTERNAL_IP>` | **DNS only** (Grey Cloud) initially |
| `A` | `www` | `<YOUR_GCP_VM_EXTERNAL_IP>` | **DNS only** (Grey Cloud) initially |

Then in **Cloudflare Dashboard → SSL/TLS → Overview**:
- Set encryption mode to **`Full (strict)`** *(never use `Flexible` — Flexible causes HTTPS redirect loops)*.

## 4. Run the One-Command Deploy Script on the GCP VM
```bash
cd ~/wedding-app
sudo bash deploy/deploy.sh --domain purrfectlyadhena.com
```
*(Optional: add `--admin-key "YourSecretKey"` if you want to pick your own admin key instead of an auto-generated one.)*

This automatically:
1. Installs **Node.js 22 LTS** and **Caddy**.
2. Builds the TypeScript backend (`backend/dist/`) and React + TypeScript frontend (`frontend/dist/`).
3. Generates `.env` secrets (`ADMIN_KEY`, `ROUTE_SECRET`, `SESSION_SECRET`) and initializes SQLite (`data/wedding.db`).
4. Starts `wedding-invite.service` via `systemd`.
5. Automatically provisions a free **Let's Encrypt HTTPS certificate** for `https://purrfectlyadhena.com` and redirects `www.purrfectlyadhena.com` → `https://purrfectlyadhena.com`.
6. Prints your **Admin Direct URL** (`https://purrfectlyadhena.com/?key=...`) and your **3 private hashed invite links**.

Once `https://purrfectlyadhena.com` loads with the HTTPS padlock (~15 seconds), you can either keep Cloudflare on **DNS only** or switch both `A` records to **Proxied (Orange Cloud)** (with SSL/TLS kept on **`Full (strict)`**).

---

## Alternative: Using a 15-Year Cloudflare Origin Certificate (Orange Cloud from Minute 1)
If you prefer keeping Cloudflare **Proxied (Orange Cloud)** on from the very beginning:
1. In **Cloudflare Dashboard → SSL/TLS → Origin Server → Create Certificate**, generate a free 15-year RSA/ECDSA certificate for `purrfectlyadhena.com` and `*.purrfectlyadhena.com`.
2. Save the Origin Certificate to `~/origin.pem` and Private Key to `~/origin.key` on your GCP VM.
3. Run:
   ```bash
   sudo bash ~/wedding-app/deploy/attach-domain.sh purrfectlyadhena.com \
     --origin-cert ~/origin.pem \
     --origin-key ~/origin.key
   ```
4. Ensure Cloudflare **SSL/TLS → Overview** is set to **`Full (strict)`** and both `A` records are **Proxied (Orange Cloud)**.

---

## Everyday Operations
- **Edit UPI IDs**: `nano ~/wedding-app/.env && sudo systemctl restart wedding-invite`
- **View backend logs**: `sudo journalctl -u wedding-invite -f`
- **View HTTPS / Caddy logs**: `sudo journalctl -u caddy -n 40 -f`
- **Re-print your hashed links**: `cd ~/wedding-app && npm run print-links`
- **Backup SQLite database**: `cp ~/wedding-app/data/wedding.db ~/wedding-backup-$(date +%F).db`
