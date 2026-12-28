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

## Before you accept payments

Replace these. The old values were stored in the project's Git history, so treat them as known to others.

- **Razorpay:** dashboard > Account & Settings > API keys > Regenerate.
- **Gmail:** Google Account > Security > App passwords. Delete the old one and create a new one.

Put the new values in `backend/.env`, press Reload, and run the check below. Then buy the ₹99 plan once yourself and refund it from Razorpay.

Optional: in Razorpay, add a webhook to `https://krynovatechnology.pythonanywhere.com/api/razorpay-webhook` for `payment.captured`, and put its secret in `.env`. It switches Premium on even if the customer closes the page too early.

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

Then upload `frontend/dist`. Phone, email and hours are in `frontend/src/data/company.js`; services and package prices in `frontend/src/data/offers.js`; Premium prices in `backend/config.py`; page titles for Google in `backend/site_meta.json`.

Tests: `cd backend && pip install pytest && python -m pytest`

## If you use Git

`backend/.env` used to be tracked by Git. Run `git rm --cached backend/.env` before you commit, and keep a copy of the server's `.env`, because the next `git pull` there will remove it.
