# Module PPSPS — Angular Web

## Écrans
- Liste : `app-ppsps-list`
- Détail : `app-ppsps-detail`
- Formulaire : `app-ppsps-form`

## Services
- `PpspsService.getAll()`
- `PpspsService.getById(id)`
- `PpspsService.create(payload)`

## Flux utilisateur
1. L’utilisateur crée un PPSPS via le formulaire.
2. Le PPSPS apparaît dans la liste.
3. Il peut être consulté dans le détail.

## Tests UI
- ✅ Création OK
- ✅ Rendu liste OK
- ✅ Erreur 404 gérée
