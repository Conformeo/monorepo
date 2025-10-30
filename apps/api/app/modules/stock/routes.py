from fastapi import APIRouter, Depends, HTTPException, status, File, UploadFile, Query
from fastapi.responses import JSONResponse
from starlette.responses import StreamingResponse
from pydantic import BaseModel, ValidationError
from sqlmodel import Session
from typing import List, Dict, Tuple
from decimal import Decimal, InvalidOperation, ROUND_HALF_UP
import logging
import csv, io

from .model import StockItem
from . import service
from app.db import get_session
from app.auth.deps import require_role

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/stock", tags=["Stock"])

# ---------- Modèle interne (utilisé pour contrôle, pas pour le retour principal) ----------
class InventaireItem(BaseModel):
    chantier: str
    nom: str
    categorie: str
    stock_net: int

# ---------- Utils ----------
def _s(v) -> str:
    return "" if v is None else str(v).strip()

def _i(v) -> int:
    if v is None:
        return 0
    if isinstance(v, bool):
        return int(v)
    if isinstance(v, int):
        return v
    try:
        if isinstance(v, float):
            v = Decimal(str(v))
        elif isinstance(v, Decimal):
            pass
        else:
            sv = str(v).strip()
            if sv == "":
                return 0
            sv = sv.replace(",", ".")
            v = Decimal(sv)
        return int(v.to_integral_value(rounding=ROUND_HALF_UP))
    except (InvalidOperation, ValueError, TypeError):
        return 0

def _is_entree(mvt: str) -> bool:
    m = _s(mvt).lower()
    return m in {"entrée", "entree", "in", "plus", "ajout", "add", "entre"}

def _compute_inventaire(rows: List[StockItem]) -> List[Dict]:
    """Retourne une liste *de dicts simples* (types natifs) pour éviter tout 422."""
    inventaire: Dict[Tuple[str, str], Dict] = {}
    for r in rows:
        chantier  = _s(getattr(r, "chantier", ""))
        nom       = _s(getattr(r, "nom", ""))
        categorie = _s(getattr(r, "categorie", ""))
        quantite  = _i(getattr(r, "quantite", 0))
        mouvement = _s(getattr(r, "mouvement", "entrée"))

        delta = quantite if _is_entree(mouvement) else -quantite
        key = (chantier, nom)

        if key not in inventaire:
            inventaire[key] = {
                "chantier": chantier,
                "nom": nom,
                "categorie": categorie,
                "stock_net": 0,
            }
        inventaire[key]["stock_net"] = _i(inventaire[key]["stock_net"]) + delta

    return list(inventaire.values())

# ---------- ROUTES FIXES EN PREMIER (pour éviter que /{id} “gobe” /inventaire) ----------

# Liste de tous les articles (GET sur chemin vide)
@router.get("", response_model=List[StockItem])
def list_items(session: Session = Depends(get_session), user=Depends(require_role("operator"))):
    return service.list_items(session)

# Création d'un article (POST sur chemin vide)
@router.post("", response_model=StockItem, status_code=status.HTTP_201_CREATED)
def create_item(data: dict, session: Session = Depends(get_session), user=Depends(require_role("admin"))):
    try:
        return service.create_item(session, data)
    except KeyError as e:
        raise HTTPException(status_code=400, detail=f"Champ manquant: {e}")

# Import CSV
@router.post("/import")
def import_csv(file: UploadFile = File(...), session: Session = Depends(get_session), user=Depends(require_role("admin"))):
    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Fichier CSV attendu")

    content = file.file.read().decode("utf-8-sig")
    reader = csv.DictReader(io.StringIO(content))
    required = {"chantier", "nom", "categorie", "quantite", "mouvement"}
    headers = set([_s(h) for h in (reader.fieldnames or [])])

    if not required.issubset(headers):
        raise HTTPException(status_code=400, detail=f"En-têtes requis: {sorted(list(required))}")

    created, errors = 0, []
    line = 1
    for row in reader:
        line += 1
        try:
            payload = {
                "chantier": _s(row.get("chantier")),
                "nom": _s(row.get("nom")),
                "categorie": _s(row.get("categorie") or "Divers"),
                "quantite": _i(row.get("quantite")),
                "mouvement": _s(row.get("mouvement") or "entrée"),
            }
            if payload["quantite"] <= 0:
                raise ValueError("quantite doit être > 0")
            if not (_is_entree(payload["mouvement"]) or _s(payload["mouvement"]).lower() in {"sortie", "out", "moins", "remove"}):
                raise ValueError("mouvement doit être 'entrée'/'entree' ou 'sortie'")

            service.create_item(session, payload)
            created += 1
        except Exception as e:
            errors.append({"line": line, "error": str(e), "row": row})

    return JSONResponse({"created": created, "errors": errors})

# Inventaire (avec filtre chantier optionnel) — FIX
@router.get("/inventaire")
def get_inventaire(
    session: Session = Depends(get_session),
    user=Depends(require_role("operator")),
    chantier: str | None = Query(None, description="Filtrer par nom de chantier"),
):
    try:
        # Essaie de déléguer le filtre au service s'il l'accepte
        try:
            rows = service.list_items(session, chantier=chantier)  # peut lever TypeError si arg inconnu
        except TypeError:
            rows_all = service.list_items(session)
            rows = [r for r in rows_all if chantier is None or _s(getattr(r, "chantier", "")) == _s(chantier)]

        inv_items = _compute_inventaire(rows)

        safe_data = [{
            "chantier": _s(r.get("chantier")),
            "nom": _s(r.get("nom")),
            "categorie": _s(r.get("categorie")),
            "stock_net": _i(r.get("stock_net")),
        } for r in inv_items]

        return JSONResponse(content=safe_data)
    except Exception as e:
        logger.exception("Erreur inventaire")
        raise HTTPException(status_code=500, detail=f"Erreur inventaire: {e}")

# Inventaire DEBUG (pydantic strict) — utile pour traquer des lignes “sales”
@router.get("/inventaire.debug", response_model=List[InventaireItem])
def get_inventaire_debug(session: Session = Depends(get_session), user=Depends(require_role("operator"))):
    rows = _compute_inventaire(service.list_items(session))
    out: List[InventaireItem] = []
    for r in rows:
        try:
            out.append(InventaireItem(**r))
        except ValidationError as e:
            logger.warning(f"[inventaire.debug] Ligne non conforme: {r} -> {e}")
            out.append(InventaireItem(
                chantier=_s(r.get("chantier")),
                nom=_s(r.get("nom")),
                categorie=_s(r.get("categorie")),
                stock_net=_i(r.get("stock_net")),
            ))
    return out

# Export CSV inventaire
@router.get("/inventaire.csv", response_class=StreamingResponse)
def export_inventaire_csv(session: Session = Depends(get_session), user=Depends(require_role("operator"))):
    inv = _compute_inventaire(service.list_items(session))
    from io import StringIO
    buf = StringIO()
    w = csv.DictWriter(buf, fieldnames=["chantier", "nom", "categorie", "stock_net"])
    w.writeheader()
    for row in inv:
        w.writerow({
            "chantier": _s(row["chantier"]),
            "nom": _s(row["nom"]),
            "categorie": _s(row["categorie"]),
            "stock_net": _i(row["stock_net"]),
        })
    buf.seek(0)
    return StreamingResponse(
        iter([buf.read()]),
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="inventaire_net.csv"'}
    )

# ---------- ROUTE DYNAMIQUE EN DERNIER (pour éviter toute collision) ----------
@router.get("/{id}", response_model=StockItem)
def get_item(id: int, session: Session = Depends(get_session), user=Depends(require_role("operator"))):
    item = service.get_item(session, id)
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Élément introuvable")
    return item
