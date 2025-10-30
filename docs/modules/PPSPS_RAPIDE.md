# Module PPSPS rapide (MVP)

## 1. Objectifs & valeur
Créer vite un PPSPS simplifié pour un chantier (gain de temps, réduction d’erreurs).

## 2. Acteurs & rôles
- Chef d’entreprise: crée/valide
- Conducteur: complète
- Opérateur: lecture seule
- Auditeur: contrôle

## 3. KPIs
- Taux de PPSPS validés
- Temps de saisie
- Erreurs bloquantes

## 4. Données (MVP)
id:int, chantier:str, responsable:str, date:datetime (auto), etat:enum[brouillon|validé]

## 5. Règles
- etat=brouillon par défaut
- date auto
- versionnement ultérieur

## 6. API
GET /api/ppsps, GET /api/ppsps/{id}, POST /api/ppsps

## 7. UI/UX
Liste, Détail, Formulaire (validations simples)

## 8. Flux
submit -> POST -> reload

## 9. RGPD
Pas de données perso sensibles (MVP)

## 10. Tests
API: liste vide, création OK

## 11. Observabilité
INFO création, WARN non trouvé

## 12. Import
CSV ultérieur

## 13. Risques
Doublons chantier, compat PDF

## 14. Export
- **PDF** : GET /api/ppsps/{id}/pdf (ReportLab)
- Contenu : en-tête Conforméo, champs clés du PPSPS (ID, chantier, responsable, état, date)
- **CSV : GET /api/ppsps.csv** (liste complète)


