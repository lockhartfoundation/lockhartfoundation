# Lockhart Foundation website

A static site with no build step. Upload the contents of this folder to a GitHub repository and turn on GitHub Pages.

## 1. Publish on GitHub Pages
1. Upload **everything in this folder** to the repository root, keeping the folders and the hidden `.nojekyll` file.
2. **Settings → Pages**: Source **Deploy from a branch**, branch `main`, folder `/ (root)`, then **Save**.

## 2. Connect lockhartfoundation.org
The `CNAME` file already contains `lockhartfoundation.org`.
1. At your domain registrar, add these DNS records for `lockhartfoundation.org`:
   - Four **A** records: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - Optional IPv6 **AAAA** records: `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`
   - A **CNAME** record for `www` pointing to `<your-github-username>.github.io`
   - Remove any other A/AAAA/CNAME records for the bare domain and `www` (for example old Bubble records).
2. **Settings → Pages → Custom domain**: enter `lockhartfoundation.org` and save. Once the DNS check passes (minutes to a few hours), tick **Enforce HTTPS**.
3. Recommended: verify the domain under your GitHub account (**Settings → Pages → Add a domain**) so no one else can claim it.

## 3. Grant applications → Google Sheets
`google-apps-script.gs` receives applications. Setup: Google Sheet → **Extensions → Apps Script** → paste the file → **Deploy → New deployment → Web app** (Execute as **Me**, Who has access **Anyone**) → copy the `/exec` URL into `formEndpoint` in `assets/config.js`.

## 4. Newsletter → Firebase
1. In the Firebase console, create (or open) a project and add a **Web app** (the </> icon). Copy `apiKey` and `projectId` from the config it shows.
2. **Build → Firestore Database → Create database** (production mode, any region).
3. **Firestore → Rules**: replace the rules with the contents of `firestore.rules` and **Publish**.
4. Paste `apiKey` and `projectId` into the `firebase` section of `assets/config.js`.
5. Optional: **Project settings → API keys** in Google Cloud, restrict the key to the website `https://lockhartfoundation.org/*`.

Sign-ups appear in Firestore under **subscribers**, one document per email. Export them from the console when you send a newsletter. The website can only add emails; it can't read or change the list.

## Editing content
All articles, reports, initiatives and topics are in `assets/data.js`. Images are in `assets/img/`. The share image is `assets/icons/og-image.jpg`.
