# Page: StockDashboardPage

## Rôle
Page “tout-en-un” pour la gestion de stock chantier :
- KPI + filtres (app-stock-dashboard)
- Courbe temporelle masquable (app-stock-evolution)
- Inventaire net + export CSV (app-stock-inventaire)
- Import CSV + création + liste des mouvements

## Style
- Cartes arrondies, bord #e5e7eb, fond blanc
- Grille 2 colonnes responsive > 980px

## Intégration
- Sans routeur : `app.component` rend `<app-stock-dashboard-page>`
- Avec routeur : chemin `/stock`
