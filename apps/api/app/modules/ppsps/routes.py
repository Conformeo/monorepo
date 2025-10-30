from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from sqlmodel import Session
from typing import List
from .model import PPSPS
from . import service
from .pdf import generate_ppsps_pdf
from app.db import get_session
from io import BytesIO, StringIO
import csv

from app.auth.deps import require_role

router = APIRouter(prefix="/api/ppsps", tags=["PPSPS"])

@router.get("", response_model=List[PPSPS])
def list_ppsps(session: Session = Depends(get_session), user=Depends(require_role("operator"))):
    return service.list_ppsps(session)

@router.get("/{pp_id}", response_model=PPSPS)
def get_ppsps(pp_id: int, session: Session = Depends(get_session), user=Depends(require_role("operator"))):
    p = service.get_ppsps(session, pp_id)
    if not p:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="PPSPS non trouvé")
    return p

@router.post("", response_model=PPSPS, status_code=status.HTTP_201_CREATED)
def create_ppsps(data: dict, session: Session = Depends(get_session), user=Depends(require_role("admin"))):
    chantier = data.get("chantier")
    responsable = data.get("responsable")
    if not chantier or not responsable:
        raise HTTPException(status_code=400, detail="Chantier et responsable requis")
    return service.create_ppsps(session, chantier, responsable)

# --- Nouveau : PDF ---
@router.get("/{pp_id}/pdf", response_class=StreamingResponse)
def get_ppsps_pdf(pp_id: int, session: Session = Depends(get_session), user=Depends(require_role("operator"))):
    p = service.get_ppsps(session, pp_id)
    if not p:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="PPSPS non trouvé")

    pdf_bytes = generate_ppsps_pdf(p)
    filename = f"ppsps_{p.id}.pdf"
    return StreamingResponse(
        BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'}
    )

# --- Nouveau : Export CSV ---
@router.get(".csv", response_class=StreamingResponse)
def export_csv(session: Session = Depends(get_session), user=Depends(require_role("operator"))):
    rows = service.list_ppsps(session)
    out = StringIO()
    w = csv.writer(out)
    w.writerow(["id","chantier","responsable","etat","date"])
    for r in rows:
        w.writerow([r.id, r.chantier, r.responsable, r.etat, r.date])
    out.seek(0)
    return StreamingResponse(
        iter([out.read()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=ppsps.csv"}
    )
