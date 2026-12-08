# SOCPERS Research Lab Website (FPSE – UVT)

Website bilingv (**RO / EN**) pentru **Social Cognition and Personality Assessment Lab (SOCPERS)**, Facultatea de Psihologie și Științe ale Educației (Str. Paris nr. 1), Universitatea de Vest din Timișoara.

## Rulare locală
```bash
node server.js
```
Apoi deschide [http://localhost:3000](http://localhost:3000). Endpoint de verificare healthcheck: `/health`.

## Actualizarea conținutului (JSON)
Toate datele dinamice se află în directorul `data/`:
- `data/team.json` — coordonatori seniori, membri (pentru a activa un membru nou, ex. **Sebastian Condoiu**, adaugă poza `.jpg` în `assets/img/team/`, completează câmpurile `photo` și `bio` și schimbă `"active": true`; pentru poze portret înalte adaugă `"photoFit": "contain"`), colaboratori externi și alumni.
- `data/publications.json` — articole cu DOI, tip studiu, rezumat RO/EN, tag-uri, cărți și brevete.
- `data/grants.json` — granturi active (`"status": "active"`) și finalizate (`"status": "completed"`).
- `data/news.json` — studii viitoare, întâlniri de laborator, granturi și evenimente.

## Deploy pe GitHub + Railway
1. **GitHub:** creează un repository nou (ex. `socpers-website`) și încarcă acest director (fie prin `git push`, fie direct prin GitHub Desktop / *Upload files*).
2. **Railway:** creează un proiect nou în [Railway](https://railway.app/) → **Deploy from GitHub repo** → selectează `socpers-website`.
   - Railway detectează automat `railway.json` + `package.json` (zero dependențe externe, build în câteva secunde) și pornește `node server.js` cu healthcheck pe `/health`.
3. **Domeniu personalizat:** în Railway → *Settings → Networking → Custom Domain* adaugă `socpers.psihologietm.ro` și configurează înregistrarea DNS (CNAME) primită.
