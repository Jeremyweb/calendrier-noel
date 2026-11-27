# Calendrier de l’Avent

Calendrier 3D (Nuxt 4 + TresJS) — 25 cases, ouverture à 00:01 Europe/Paris, accès par mot de passe.

## Démarrage

```bash
# Node 22+ recommandé (fnm use 22)
cp .env.example .env
npm install
npm run dev
```

Mot de passe par défaut (local) : `noel2026`  
Mode démo local : `CALENDRIER_DEMO=true` (toutes les cases ouvrables)  
Sinon : `?demo=1` dans l’URL.

## Contenu

Édite `app/data/days.ts` pour titres, textes, « bons pour », et médias (`image` / `video`).

Médias web dans `public/images/` (`.jpg` / `.mp4`). Les `.HEIC` / `.MOV` bruts sont ignorés par git.

## Vercel

1. Importer le repo sur Vercel (framework Nuxt).
2. Variables d’environnement :
   - `CALENDRIER_PASSWORD` — mot de passe d’accès
   - `CALENDRIER_DEMO` — `false` en prod
3. Deploy.

Le site est en `noindex` (pas d’indexation publique).
