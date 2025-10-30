from io import BytesIO
from datetime import datetime
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import cm
from reportlab.lib import colors
from .model import PPSPS

PRIMARY = colors.HexColor("#3B82F6")   # Bleu Conforméo
INK     = colors.HexColor("#111827")   # Anthracite

def hline(c, x1, y, x2, w=1, col=PRIMARY):
    c.setStrokeColor(col); c.setLineWidth(w); c.line(x1, y, x2, y)

def label_value(c, x, y, label, value):
    c.setFont("Helvetica-Bold", 11); c.setFillColor(INK); c.drawString(x, y, label)
    c.setFont("Helvetica", 11); c.drawString(x+120, y, value)

def generate_ppsps_pdf(pp: PPSPS) -> bytes:
    buf = BytesIO()
    c = canvas.Canvas(buf, pagesize=A4)
    W, H = A4
    L, R, T, B = 2*cm, W-2*cm, H-2*cm, 2*cm

    # En-tête (logo texte + titre)
    c.setFont("Helvetica-Bold", 20); c.setFillColor(INK)
    c.drawString(L, T, "Conforméo — PPSPS")
    hline(c, L, T-0.4*cm, R, w=2)

    # Bloc méta
    y = T-1.4*cm
    dt = pp.date if isinstance(pp.date, datetime) else datetime.fromisoformat(str(pp.date))
    c.setFillColor(colors.white); c.setStrokeColor(PRIMARY)
    c.setLineWidth(1); c.roundRect(L, y-4.6*cm, R-L, 4.6*cm, 10, stroke=1, fill=0)
    c.setFillColor(INK)
    label_value(c, L+0.6*cm, y-0.6*cm, "ID :", str(pp.id))
    label_value(c, L+0.6*cm, y-1.6*cm, "Chantier :", pp.chantier)
    label_value(c, L+0.6*cm, y-2.6*cm, "Responsable :", pp.responsable)
    label_value(c, L+0.6*cm, y-3.6*cm, "État :", f"{pp.etat}")
    label_value(c, L+0.6*cm, y-4.6*cm, "Date :", dt.strftime('%d/%m/%Y %H:%M'))

    # Sections Risques / Prévention (placeholder pro et prêt à enrichir)
    y2 = y-6.0*cm
    c.setFont("Helvetica-Bold", 14); c.setFillColor(INK); c.drawString(L, y2, "Risques principaux (exemples)")
    hline(c, L, y2-0.2*cm, R)
    c.setFont("Helvetica", 11)
    items1 = ["Chute de hauteur", "Manutention manuelle", "Circulation engins/piétons"]
    yy = y2-1.0*cm
    for it in items1:
        c.circle(L+0.2*cm, yy+2, 2, stroke=1, fill=1); c.setFillColor(colors.white)
        c.setFillColor(INK); c.drawString(L+0.6*cm, yy, f"- {it}")
        yy -= 0.8*cm

    y3 = yy-0.6*cm
    c.setFont("Helvetica-Bold", 14); c.drawString(L, y3, "Mesures de prévention (exemples)")
    hline(c, L, y3-0.2*cm, R)
    c.setFont("Helvetica", 11)
    items2 = ["Protections collectives (Garde-corps, filets)", "EPI (casque, harnais, gants)", "Balisage & plan de circulation"]
    yy = y3-1.0*cm
    for it in items2:
        c.circle(L+0.2*cm, yy+2, 2, stroke=1, fill=1); c.setFillColor(colors.white)
        c.setFillColor(INK); c.drawString(L+0.6*cm, yy, f"- {it}")
        yy -= 0.8*cm

    # Signatures
    ysig = B+2.2*cm
    c.setFont("Helvetica-Bold", 12); c.drawString(L, ysig, "Signatures")
    hline(c, L, ysig-0.2*cm, R)
    c.setFont("Helvetica", 11)
    c.drawString(L, ysig-1.0*cm, "Chef d’entreprise : ___________________________   Date : ____/____/______")
    c.drawString(L, ysig-2.0*cm, "Responsable de chantier : _____________________   Date : ____/____/______")

    # Pied de page
    c.setFont("Helvetica-Oblique", 9); c.setFillColor(colors.grey)
    c.drawRightString(R, B-0.2*cm, "Document généré automatiquement par Conforméo")
    c.setFont("Helvetica", 9); c.setFillColor(colors.grey)
    c.drawString(L, B-0.2*cm, datetime.now().strftime("Édité le %d/%m/%Y %H:%M"))

    c.showPage(); c.save()
    pdf = buf.getvalue(); buf.close()
    return pdf
