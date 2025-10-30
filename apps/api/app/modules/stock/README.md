# Module Stock chantier — API

## Objectif
Suivre les mouvements de stock (entrées/sorties) par chantier.

## Endpoints
| Méthode | Route | Description |
|----------|--------|-------------|
| GET | /api/stock | Liste des mouvements |
| GET | /api/stock/{id} | Détail |
| POST | /api/stock | Créer un mouvement |

## Modèle
- chantier:str
- nom:str
- categorie:str
- quantite:int
- mouvement:entrée/sortie
- date:datetime

### Import CSV
- **POST /api/stock/import** (multipart/form-data, champ `file`)
- En-têtes requis: `chantier,nom,categorie,quantite,mouvement`
- Réponse:
```json
{ "created": 12, "errors": [ { "line": 7, "error": "quantite doit être > 0" } ] }
