## Dashboard (Chart.js)
- Donut: répartition des **quantités** Entrées vs Sorties.
- Barres: **stock net** (entrées − sorties) par **catégorie**.
- Mise à jour via `refresh()` qui recharge `StockService.getAll()`.

### Dépendance
- `chart.js@4`

### Filtre par chantier
- Filtrage **client-side** sur le dashboard et la liste.
- Sélecteur dynamique alimenté par les chantiers présents dans les données.
- Tous les KPI et graphiques s’alignent automatiquement sur le chantier sélectionné.
