# Conforméo Web (Angular 19)

## Créer le projet
cd ../../  (depuis ce README)
ng new apps/web --routing --style=scss --standalone

## Ajouter le proxy
- Place ce fichier `proxy.conf.json` (fourni ici) dans apps/web/
- Ajoute dans angular.json -> projects.web.architect.serve.options.proxyConfig: "apps/web/proxy.conf.json"

## Installer dépendances
cd apps/web
npm ci

## Démarrer
npm run start   (ouvre http://localhost:4200)
