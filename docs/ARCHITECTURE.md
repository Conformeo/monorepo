# Architecture Conforméo (socle)

- API: FastAPI, endpoints sous /api/*
- Web: Angular 19 standalone, proxy vers API via proxy.conf.json
- Persistance: non requise pour le kickoff (in-memory). SQLite viendra ensuite.
- Qualité: minimalisme, endpoints simples, tests courts, docs à jour.

Commandes :
- API: uvicorn app.main:app --reload
- Web: npm run start  (avec proxy actif)

## Auth & Rôles (démo)
- /auth/login : {username,password} -> {token,user{username,role}}
- /auth/me, /auth/logout
- Rôles : operator (lecture), admin (lecture + création/import)
- Token opaque en mémoire (pas de persistance) : suffisant pour démos locales
