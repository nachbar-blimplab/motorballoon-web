# Firebase Hosting setup for motorballoon.com (DNS stays at DreamHost)

Dan does every step here himself, one at a time. Claude never deploys or changes DNS or cloud resources. This follows what worked for personalblimp.com on 2026-11-29 (`~/code/personalblimp-web/docs/firebase-dns-setup.md`).

## Status: done (2026-11-29)
motorballoon.com and www.motorballoon.com are on Firebase Hosting; legacy.motorballoon.com serves the old WordPress. DreamHost now has, besides its mail records: TXT `@ hosting-site=motorballoon-website`, A `@ 199.36.158.100`, CNAME `www motorballoon-website.web.app.`. Steps below are kept as the record of what was done (step 8, Search Console, is still optional).

## Known facts (2026-11-29)
- Domain registered and web-hosted at DreamHost, DNS there too (to confirm in step 3). **DNS stays there.** Email (`info@motorballoon.com`) and other records are not touched.
- The live site is WordPress with working HTTPS.
- Google Cloud project `motorballoon-website`, created by Dan. Owner: expected nachbar@blimplab.com (the VM's gcloud and Firebase login).

## 1. Add Firebase to the project
1. https://console.firebase.google.com > **Create a project** > **Add Firebase to Google Cloud project** > `motorballoon-website`. Skip Google Analytics.
2. **Build > Hosting > Get started**, click through. Note the site ID (probably `motorballoon-website`, https://motorballoon-website.web.app). Spark (free) plan.
3. If the project's owner isn't nachbar@blimplab.com, grant it **Firebase Admin** and **Service Usage Consumer**.

## 2. Stage and deploy (after Phase 3)
From `~/code/motorballoon-web` on the VM: `firebase hosting:channel:deploy staging`, review the Channel URL, merge to `main`, then `firebase deploy --only hosting`. Check https://motorballoon-website.web.app before touching DNS.

## 3. Save DreamHost's current records
Before changing anything, write down every DNS record DreamHost shows for the domain (DreamHost panel > **Websites > Manage Websites** > the domain > **DNS**), and paste them to Claude for this doc. The panel hides the records DreamHost manages for mail (MX, SPF TXT, `mail`, DKIM), so also check public DNS on the VM (no `dig` there):
```
for t in A AAAA MX TXT; do curl -s "https://dns.google/resolve?name=motorballoon.com&type=$t"; echo; done
```

### Public DNS before the switch (checked by Claude via dns.google, 2026-11-29)
Nameservers `ns1/ns2/ns3.dreamhost.com` (DNS is at DreamHost, confirmed).
```
motorballoon.com              A     69.163.181.86      (DreamHost web hosting: WordPress)
motorballoon.com              AAAA  (none)
motorballoon.com              MX    0 mx1.mailchannels.net.
motorballoon.com              MX    0 mx2.mailchannels.net.
motorballoon.com              TXT   v=spf1 mx include:netblocks.dreamhost.com include:relay.mailchannels.net -all
dreamhost._domainkey          TXT   v=DKIM1; k=rsa; h=sha256; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAxU1XWGiREomKek9GD...
_dmarc                        (none)
www                           A     69.163.181.86
ftp, ssh                      A     69.163.181.86
mail                          A     64.90.62.162
webmail                       A     69.163.136.138
legacy                        (none yet)
```
After the switch, MX, the SPF TXT, DKIM, `mail` and `webmail` must be unchanged.

### DreamHost panel records (pasted by Dan, 2026-11-29)
Custom records (Dan's; leave alone):
```
bfluvswei2hi          CNAME  gv-rjef7n3amyl2ey.dv.googlehosted.com   (Google domain verification)
blog                  CNAME  ghs.google.com                          (Blogger: blog.motorballoon.com, "Building a Motor Balloon", live)
```
DreamHost-managed records:
```
@                     A      69.163.181.86        <- website: becomes Firebase at the switch
www                   A      69.163.181.86        <- website: becomes Firebase (CNAME) at the switch
ftp                   A      69.163.181.86        (DreamHost removed these for personalblimp.com at DNS Only)
ssh                   A      69.163.181.86
mail                  A      64.90.62.162         mail: keep
mailboxes             A      69.163.136.97        mail: keep
www.mailboxes         A      69.163.136.97        mail: keep
webmail               A      69.163.136.138       mail: keep
www.webmail           A      69.163.136.138       mail: keep
mysql                 A      64.90.32.28
@                     MX     0 mx1.mailchannels.net.   mail: keep
@                     MX     0 mx2.mailchannels.net.   mail: keep
mail                  MX     0 mx1.mailchannels.net.   mail: keep
mail                  MX     0 mx2.mailchannels.net.   mail: keep
autoconfig            CNAME  autoconfig.dreamhost.com  mail client setup: keep
_autodiscover._tcp    SRV    5 0 443 autoconfig.dreamhost.com   mail client setup: keep
@                     TXT    v=spf1 mx include:netblocks.dreamhost.com include:relay.mailchannels.net -all   keep
dreamhost._domainkey  TXT    v=DKIM1; k=rsa; h=sha256; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAxU1XWGiREomKek9GDEXL3vglAclzQDiWx5liR5pG4/gtOb/zMp2yh69WwjpSNhmZLmK4KX1KdG2ek6vhGWeF6bfJXATUKAed/aWwSsGtB11nWlI+NpDa7uhQ7sdW6Iy0MkSuzLFEl3RKT4aNkYy2tOMppKIT3mX1cckC+uAYzrDrbylBU8zckjWNkd3KMAaQitfl72FdozuRtV+4SBWPkscETggMTrDIWa3BxXcqAqOgYuqBmlKLL/mSfXWYQHdzyxVM/qJR89SJ8EDqwAyo/kw4Mr5HQCTq4PFlzwyS2d9Wj8czQqWRRxR2kR5YaByBP5jrPyje+GI/rIVNQdKJ7wIDAQAB   keep
@                     NS     ns1/ns2/ns3.dreamhost.com.
```
Only `@` and `www` should change. After DNS Only, check that every "keep" record above is still served (`dns.google`).

## 3a. Keep the old site as legacy.motorballoon.com
Do this before step 4, while the old site still works.
1. DreamHost panel > **Websites** > **Add website** > `legacy.motorballoon.com`, fully hosted, with its web directory set to the **existing** motorballoon.com folder on the server (usually `~/motorballoon.com`), not a new empty one. DreamHost creates the subdomain's DNS records and an HTTPS certificate.
2. **WordPress siteurl.** Unlike personalblimp.com's blog, this WordPress works, and its `siteurl` and `home` options are `https://motorballoon.com`. Until they change, https://legacy.motorballoon.com redirects to motorballoon.com. Don't change them in **Settings > General** before the cutover (that breaks the live site). At cutover, add to `wp-config.php` **on the DreamHost server** (never in git), above "That's all, stop editing!":
   ```
   define('WP_HOME','https://legacy.motorballoon.com');
   define('WP_SITEURL','https://legacy.motorballoon.com');
   ```
   Then check https://legacy.motorballoon.com and https://legacy.motorballoon.com/wp-admin load. Avada stores absolute `https://motorballoon.com/wp-content/uploads/...` image URLs in page content; after the cutover those go to the new site, which redirects them to `/images/...`, so the legacy pages still show their images.
3. Keep search engines off the copy: **Settings > Reading > Discourage search engines** in the legacy WordPress, after the cutover.
4. Check before step 4 that switching motorballoon.com to DNS Only keeps the shared folder (it did for personalblimp.com).

## 4. Free the apex and www records at DreamHost
While DreamHost web-hosts the domain, it manages the apex and `www` A/AAAA records itself and won't let you replace them. Change the domain's hosting to **DNS Only** (DreamHost panel > **Websites > Manage Websites** > motorballoon.com > the hosting settings). For personalblimp.com this kept the files and the legacy site, and DreamHost removed its `@`, `www`, `ftp` and `ssh` A records at its nameservers within minutes, though the panel's list kept showing them for a while. Check the real state with `dns.google`, not the panel.

Do it only after step 2 (production deployed), and right after adding the TXT record in step 5, so the gap is just DNS propagation. Expect a short window where https://motorballoon.com shows a certificate error until Firebase issues its certificate.

## 5. Connect the domain in Firebase
1. Firebase console > **Hosting > Add custom domain** > `motorballoon.com` > Continue.
2. Firebase lists the records, usually `TXT @ hosting-site=motorballoon-website` and `A @ 199.36.158.100`. Firebase's values win over this doc.
3. Add the **TXT** record in DreamHost's DNS panel as a custom record **before** step 4, then the **A** record right after DNS Only. Remove any remaining DreamHost A or **AAAA** records at the apex (a leftover AAAA blocks verification and certificates). Leave MX and SPF alone.
4. Back in Firebase, **Verify**. "ACME challenge failed: 404" or "Records not yet detected" right after the switch were just propagation for personalblimp.com. Certificates take minutes to 24 hours.

## 6. www
Firebase > **Add custom domain** > `www.motorballoon.com` > **Redirect to** `motorballoon.com`. Add the record it asks for at DreamHost (usually `CNAME www motorballoon-website.web.app.`).

## 7. Check
On the VM: `curl -s 'https://dns.google/resolve?name=motorballoon.com&type=A'`, the same for `AAAA`, `MX`, `TXT` and `www.motorballoon.com`. MX and SPF must match step 3. Send a test email to `info@motorballoon.com`.

## 8. Optional
Google Search Console: verify by DNS TXT and submit `sitemap.xml`.
