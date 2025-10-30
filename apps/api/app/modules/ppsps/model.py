from sqlmodel import SQLModel, Field
from datetime import datetime
from typing import Optional
from enum import Enum # ⭐️ NOUVEAU : Importation de Enum
from sqlalchemy import text # ⭐️ NOUVEAU : Importation de 'text' pour SQL par défaut

# 1. Définir l'énumération des états possibles
# C'est la méthode correcte pour définir des valeurs fixes dans SQLModel/SQLAlchemy
class EtatPPSPS(str, Enum): 
    brouillon = "brouillon"
    valide = "validé"

class PPSPS(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    chantier: str
    responsable: str
    
    # 2. Date de création : Utilisation de 'server_default' pour laisser la base de données
    # gérer la date (plus robuste et précis).
    date: datetime = Field(
        default_factory=datetime.utcnow, # Fallback en Python (moins prioritaire)
        sa_column_kwargs={"server_default": text("CURRENT_TIMESTAMP")} # ⭐️ NOUVEAU: Utilise l'horodatage du serveur SQL
    )
    
    # 3. État : Utilisation de la classe Enum définie ci-dessus
    etat: EtatPPSPS = Field(default=EtatPPSPS.brouillon) # ⭐️ CORRIGÉ: Utilise la classe Enum

    # 4. (Facultatif) Ajoutez un champ 'updated_at' pour les mises à jour
    updated_at: datetime = Field(
        default_factory=datetime.utcnow, 
        sa_column_kwargs={"onupdate": text("CURRENT_TIMESTAMP")} # Met à jour automatiquement lors de la modification
    )