# Module Stock chantier (MVP)

## 1. Objectif
Permettre la traçabilité du matériel entrant/sortant sur un chantier.

## 2. Acteurs
- Chef d’entreprise : contrôle
- Conducteur de travaux : saisie
- Opérateur : consultation

## 3. Données
| Champ | Type | Description |
|--------|------|--------------|
| id | int | PK |
| chantier | str | Nom du chantier |
| nom | str | Équipement ou matériau |
| categorie | str | Catégorie (EPI, outil, etc.) |
| quantite | int | Quantité |
| mouvement | enum | entrée/sortie |
| date | datetime | Auto |

## 4. API
- GET /api/stock
- GET /api/stock/{id}
- POST /api/stock

## 5. UI/UX
2 écrans : formulaire + liste, validations simples.

## 6. Flux
- Saisie → POST API → refresh liste.

## 7. Tests
- Création OK
- Quantité négative refusée (future règle)

## 8. Inventaire net
- **GET /api/stock/inventaire** → retourne le solde par article et chantier
- **GET /api/stock/inventaire.csv** → export CSV complet
- Calcul : `entrées - sorties`
- Colonnes : `chantier, nom, categorie, stock_net`
- Utilisé par `StockInventaireComponent` pour affichage et export

## 9. Évolution temporelle du stock
- Affichage de la **quantité cumulée dans le temps**.
- Basé sur les dates des mouvements (entrées/sorties).
- Sélecteur chantier + bouton **Afficher/Masquer** pour alléger l'interface.
- Utilise `chart.js` + `chartjs-adapter-date-fns`.

