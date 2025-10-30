# Module PPSPS — API (version SQLite)

## Objectif
Persistance réelle avec SQLite via SQLModel.

## Endpoints
- GET /api/ppsps : liste complète
- GET /api/ppsps/{id} : un PPSPS
- POST /api/ppsps : création
- GET /api/ppsps/{id}/pdf** → export du PPSPS en PDF (attachment)

## Schéma
| Champ | Type | Description |
|--------|------|--------------|
| id | int | PK |
| chantier | str | Nom du chantier |
| responsable | str | Responsable |
| date | datetime | Auto |
| etat | enum | brouillon/validé |

## Base
Fichier SQLite local : `app/conformeo.db`

## Logs
- INFO création PPSPS
- WARN id non trouvé

## Génération PDF
- Lib: ReportLab
- Page: A4, en-tête Conforméo, méta (ID, chantier, responsable, état, date)
- Fichier: `ppsps_<id>.pdf`

## Test minimal
- POST /api/ppsps
- GET /api/ppsps
- GET /api/ppsps/{id}
