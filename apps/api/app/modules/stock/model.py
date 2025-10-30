# app/modules/stock/model.py

from sqlmodel import SQLModel, Field
from datetime import datetime
from typing import Optional
from enum import Enum # ⭐️ Importez Enum

# 1. Définir l'énumération des mouvements possibles
class MouvementStock(str, Enum):
    entree = "entrée"
    sortie = "sortie"

class StockItem(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    chantier: str
    nom: str
    categorie: str
    quantite: int
    
    # ⭐️ CORRIGÉ: Utiliser l'Enum à la place de Literal
    mouvement: MouvementStock = MouvementStock.entree 
    
    date: datetime = Field(default_factory=datetime.utcnow)
    