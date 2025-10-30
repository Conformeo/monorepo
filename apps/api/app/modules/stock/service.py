from sqlmodel import Session, select
from typing import List, Optional
from .model import StockItem
from datetime import datetime

def list_items(session: Session) -> List[StockItem]:
    return session.exec(select(StockItem)).all()

def get_item(session: Session, id: int) -> Optional[StockItem]:
    return session.get(StockItem, id)

def create_item(session: Session, data: dict) -> StockItem:
    s = StockItem(
        chantier=data["chantier"],
        nom=data["nom"],
        categorie=data.get("categorie", "Divers"),
        quantite=int(data.get("quantite", 1)),
        mouvement=data.get("mouvement", "entrée"),
        date=datetime.utcnow()
    )
    session.add(s)
    session.commit()
    session.refresh(s)
    return s
