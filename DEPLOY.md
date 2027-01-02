# Putting the website on PythonAnywhere

It runs on the free account. No other server, database or paid service is needed.

## Upload

1. On the **Files** tab, upload `nexora-business.zip` to your home folder.
2. Open a **Bash** console and run:

   ```
   unzip -o ~/nexora-business.zip -d ~
   bash ~/nexora-business/setup.sh
   ```

   This backs up and upgrades your existing database, installs four small packages, and asks you to create the admin login. If your current site is in a different folder, first copy its `backend/nexora.db` (and `backend/.env`, if there is one) into `~/nexora-business/backend/`.
3. Follow the five lines it prints for the **Web** tab, then press **Reload**.
4. Open the site, then sign in at `/login`.

If something fails, the reason is in the **Error log** link on the Web tab.

## Update from the version before

Upload the new zip and run the same two lines. Your database, admin login and `.env` stay (the zip itself holds no passwords), and a copy of the database is saved first. Two new products are added. Products you changed yourself in `/admin` keep your words. **Press Reload on the Web tab**, or the old titles stay.

To see that it worked, open `/faq` and `/demos/hrms`, then right-click, **View page source** on the home page: you must see the real text, not "turn on JavaScript".

If you already have an own domain, keep `SITE_URL=` in `.env` as it is.

## The full demos

`/demos/…` opens the real programs with a sample company. They are finished files (`frontend/dist/live`) and need no MySQL, Node.js or second server. All names and numbers in them are invented. TaskFlow lets visitors change things until they reload; the others show every page but do not save.

To renew a demo after you change a program, see `frontend/live-demos/README.md`.

## Google, Bing and AI answers

Do the steps in **SEO.md**. They are the part that no code can do.

## The new name in the web address

On a free account the address always starts with the account name, so today's site would still open at `krynovatechnology.pythonanywhere.com`. Choose one:

- **Free:** make a new PythonAnywhere account named `nipunantra` (if it is available) and upload there. The address becomes `nipunantra.pythonanywhere.com`, and the site finds it by itself. PythonAnywhere allows one free account per person, so close the old one or ask their support first.
- **Paid:** buy `nipunantra.com`, move PythonAnywhere to a paid plan that allows your own domain, and set `SITE_URL=https://www.nipunantra.com` in `backend/.env`.

If you copy an old `.env`, empty its `SITE_URL=` line first. Afterwards add the new address in Google Search Console and in Razorpay's website settings.

## The assistant

It works at once with the built-in answers, which come from this website's own prices and services. What people ask is listed in `/admin` > Questions; use it to see what is missing.

For freer answers, put a key from Google AI Studio in `.env` as `GEMINI_API_KEY`, press Reload and run the check below. Free PythonAnywhere accounts can only reach sites on PythonAnywhere's allowlist. If the check says Gemini did not answer, the built-in assistant simply carries on.

## Before you accept payments

Replace these. The old values were stored in the project's Git history, so treat them as known to others.

- **Razorpay:** dashboard > Account & Settings > API keys > Regenerate.
- **Gmail:** Google Account > Security > App passwords. Delete the old one and create a new one.

Put the new values in `backend/.env`, press Reload, and run the check below. Then buy the ₹99 plan once yourself and refund it from Razorpay.

Optional: in Razorpay, add a webhook to `https://YOUR-ADDRESS/api/razorpay-webhook` for `payment.captured`, and put its secret in `.env`. It switches Premium on even if the customer closes the page too early.

## Everyday

| Task | How |
|---|---|
| Enquiries, reviews, products, customers | `/admin` |
| Test email, Razorpay and files | `cd ~/nexora-business/backend && ~/.virtualenvs/krynova/bin/python manage.py check` |
| Forgotten admin password | same, with `manage.py set-password` |
| Back up | download `backend/nexora.db` from the Files tab |
| Keep the free site running | PythonAnywhere asks you to click an "extend" button on the Web tab every month |

## Changing the website

Needs Node.js on your own computer, not on PythonAnywhere.

```
cd frontend
npm install
npm run build
```

Then upload `frontend/dist`. Phone, email and hours are in `frontend/src/data/company.js`; services and package prices in `frontend/src/data/offers.js`; the assistant's answers in `frontend/src/lib/assistant.js` (change prices in both); Premium prices in `backend/config.py`; page titles for Google in `backend/site_meta.json`; the software pages in `frontend/src/data/software.js`, guides in `guides.js` and general questions in `faq.js`. Run `npm run build` after each change, because it also writes the finished pages for search engines.

Tests: `cd backend && pip install pytest && python -m pytest`

## If you use Git

`backend/.env` used to be tracked by Git. Run `git rm --cached backend/.env` before you commit, and keep a copy of the server's `.env`, because the next `git pull` there will remove it.
