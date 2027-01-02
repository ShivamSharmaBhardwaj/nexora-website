# Getting found: Google, Bing and AI answers

The website does its part by itself. This list is the part only you can do. Nobody can promise first place, and a new site usually needs weeks to months before it is seen.

## Before anything else

1. **Decide the address now.** Everything Google learns belongs to one address. `nipunantra.com` and `nipunantra.in` were free on 2 January 2027. An own domain needs a paid PythonAnywhere plan. If you start on `….pythonanywhere.com` and move later, you begin again with a part of the work.
2. Put it in `backend/.env`: `SITE_URL=https://www.nipunantra.com`, press Reload.
3. Open `https://YOUR-ADDRESS/sitemap.xml`. Every address in it must begin with your address.
4. The old site `krynovatechnology.pythonanywhere.com` still shows the old name. Upload this version there too, or switch it off, so that two names do not compete.

## Week 1: tell the search engines

| Where | What to do |
|---|---|
| Google Search Console | Add the address. Domain: DNS check. PythonAnywhere address: the file `googlefbc4614f054d4cba.html` is already in the site, if it belongs to your Google account. Then **Sitemaps**: write `sitemap.xml`. Then **URL inspection**, "Request indexing" for `/`, `/products` and each product page. |
| Bing Webmaster Tools | "Import from Google Search Console" is the quickest. Or the meta tag: put its code in `.env` as `BING_CODE=`. Bing also feeds some AI assistants. |
| IndexNow (optional) | Put 32 letters or digits in `.env` as `INDEXNOW_KEY=`, Reload, then `python manage.py tell-bing`. A free PythonAnywhere account may not be allowed to reach it. |
| Google Business Profile | Name exactly **Nipunantra**, category "Software company", same phone and hours as on the website. Only if you meet customers in person. Hide the address if customers do not come to you. |

## Backlinks: links from other websites

No file on your website can make these. They have to come from others, and they count only when they are real.

**Yours, free, this week**

- [ ] LinkedIn company page "Nipunantra", with the website link, and the link in your own profile
- [ ] GitHub: website link in your profile, and in the README of one public project
- [ ] YouTube: one short video for each demo, the product page in the description
- [ ] Facebook and Instagram page, same name, phone and website
- [ ] Justdial, IndiaMART, Sulekha: a free listing
- [ ] SoftwareSuggest, GoodFirms, Clutch, AlternativeTo: a listing for each product that is ready to sell

**From people who know your work, one each week**

- [ ] Each client: a line "Software by Nipunantra" with a link, where they agree
- [ ] A hosting, hardware or CA firm you work with: a link from their partner page
- [ ] A local business group or college in Agra: offer a talk, and ask for a link to the guide you used
- [ ] An STP or solar maintenance firm: offer them the STP guide for their customers

**Never**

- Buying links, "500 backlinks for ₹999", link exchange groups, automatic comments. Google calls this link spam, and it can lower the whole site.
- Reviews you write yourself. Ask real customers for a Google review and for one on `/testimonials`.

Write name, phone and city the same everywhere. That sameness helps Google and AI tools see that all of it is one company.

## What is already in the website

- 55 finished pages in plain HTML. The version before gave readers without JavaScript only "turn on JavaScript", and many AI readers are of that kind.
- Own title, description, main address and picture for every page, and a sitemap with real dates.
- Structured data: company, founder, software, services, prices, guides, questions, path.
- Nine guides with worked examples and sources, a questions page, an about page, links between all of them.
- `robots.txt` open to all search engines and AI readers. The full demos are marked "do not list".
- `llms.txt` and `llms-full.txt`, a plain text copy for AI tools.

Two honest notes. Google stopped showing the drop-down questions under search results in May 2026, so the FAQ helps readers and AI answers, not the look of the result. Google also says it does not use `llms.txt`; it is there for other tools and costs nothing.

## Every month, one hour

1. Search Console, **Performance**: which words bring people? Put those words into the page that should answer them.
2. Search Console, **Pages**: anything not indexed, and why.
3. Write one new guide from a question a customer really asked (`frontend/src/data/guides.js`). This is worth more than any setting.
4. Ask ChatGPT, Gemini and Perplexity "HRMS software in Agra" or "software to split rent between owners". Note if you are named and which sites they quote. Try to get onto those sites.
5. Change `updated` in a guide only when you really changed it. Check the PF and ESI limits each April.
