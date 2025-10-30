from sqlmodel import Session, select
from .model import PPSPS
from datetime import datetime
from typing import List, Optional

def list_ppsps(session: Session) -> List[PPSPS]:
    return session.exec(select(PPSPS)).all()

def get_ppsps(session: Session, pp_id: int) -> Optional[PPSPS]:
    return session.get(PPSPS, pp_id)

def create_ppsps(session: Session, chantier: str, responsable: str) -> PPSPS:
    p = PPSPS(chantier=chantier, responsable=responsable, date=datetime.utcnow(), etat="brouillon")
    session.add(p)
    session.commit()
    session.refresh(p)
    return p
