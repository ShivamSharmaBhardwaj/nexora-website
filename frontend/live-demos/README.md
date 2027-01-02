# Renewing the full demos

`demo.js` answers a program's questions to its server from recorded sample data. `build.py` puts programs and recordings together into `public/live`.

1. Start the program with its own demo data, never with real data.
2. Build its pages for the address `/live/NAME/` (Vite: `npx vite build --base=/live/NAME/`, and the same as `basename` of the router).
3. Record: open every page and save each answer of `/api/...` as `{"user": ..., "get": {"/path": answer}, "post": {}}` in `NAME.PERSON.json`.
4. `python build.py FOLDER-WITH-PROGRAMS FOLDER-WITH-RECORDINGS`, then `npm run build`.

`build.py` makes phone numbers impossible and swaps firm names. Read the recordings yourself as well before you publish them.
