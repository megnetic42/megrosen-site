# Moving megrosen.me off Squarespace

Total time: about 30 minutes. Do step 1 before November 20, while the old site is still live.

## 1. Download your images (on your Mac)

1. Unzip `megrosen-site.zip` somewhere easy, like your Documents folder.
2. Open **Terminal** (Spotlight → "Terminal").
3. Type `bash ` (with a space after it), drag `download-images.sh` from the folder into the Terminal window, then press Return.
4. Wait for it to finish. It should report **119 images saved, 0 failed**. If any fail, run it again; it skips the ones it already has.

Then open `index.html` in a browser to check the pages. Images won't show when you open the file directly. They'll work once the site is online.

## 2. Put it on GitHub Pages (free)

1. On github.com, create a new **public** repository named `megrosen-site`.
2. On the empty repo page, click **uploading an existing file**, and drag in everything inside the `megrosen-site` folder (not the folder itself). Commit.
   - If the browser upload struggles with the number of files, use GitHub Desktop instead.
3. Go to **Settings → Pages**. Under "Build and deployment", choose **Deploy from a branch**, branch **main**, folder **/ (root)**. Save.
4. In about a minute it'll be live at `https://<your-username>.github.io/megrosen-site/`.
   - Note: links won't fully work at that address because the site expects to sit at the root of a domain. They'll work once the domain is connected in step 3.

## 3. Point megrosen.me at GitHub

In Squarespace: **Domains → megrosen.me → DNS**. Delete the existing Squarespace records, then add:

| Type  | Host | Value |
|-------|------|-------|
| A     | @    | 185.199.108.153 |
| A     | @    | 185.199.109.153 |
| A     | @    | 185.199.110.153 |
| A     | @    | 185.199.111.153 |
| CNAME | www  | `<your-username>.github.io` |

Back in GitHub **Settings → Pages**, under "Custom domain", enter `www.megrosen.me` and save. When the check passes (can take up to a few hours), tick **Enforce HTTPS**.

## 4. Cancel the Squarespace website plan, keep the domain

Cancel the **website subscription** only. Leave the **domain** on auto-renew (~$20/year), or transfer it to Cloudflare or Porkbun later.

## Updating the site later

Edit the HTML files directly on GitHub (pencil icon) or upload replacements. Each page lives in its own folder, e.g. `about/index.html`. Images go in `images/`.

## One thing to add back

The Hack Days page had a trophy video on Squarespace. If you have the file, upload it to `images/hack-days/` and ask me to add it.
