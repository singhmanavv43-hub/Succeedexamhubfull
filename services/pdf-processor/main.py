"""PDF → MCQ extraction service (FastAPI + PyMuPDF + Tesseract OCR).

POST /extract  (multipart: file)  Authorization: Bearer $PDF_SERVICE_TOKEN
Returns: {"questions":[{number, body, options[4], answer(optional 0-3), page, image_b64[], ocr}]}
Diagrams are cropped from the page region between this question and the next, so the
original figure/table/equation image is always preserved even when text extraction is imperfect.
"""
import base64, io, os, re
import fitz  # PyMuPDF
from fastapi import FastAPI, File, Header, HTTPException, UploadFile

app = FastAPI(title="Succeed PDF Processor")
TOKEN = os.environ.get("PDF_SERVICE_TOKEN", "")
Q_RE = re.compile(r"^\s*(?:Q(?:uestion)?\.?\s*)?(\d{1,3})\s*[.):]\s+(.*)", re.I)
O_RE = re.compile(r"^\s*\(?([A-Da-d1-4])[.)]\s*(.*)")
A_RE = re.compile(r"^\s*(?:ans(?:wer)?|correct)\s*[:\-]?\s*\(?([A-Da-d1-4])\)?", re.I)


def page_lines(page, ocr_used):
    """Return [(y0, y1, text)] lines for a page, falling back to OCR for scanned pages."""
    words = page.get_text("words")
    if len(words) >= 8:
        rows = {}
        for x0, y0, x1, y1, w, b, l, n in words:
            rows.setdefault((b, l), []).append((x0, y0, y1, w))
        out = []
        for ws in rows.values():
            ws.sort()
            out.append((min(w[1] for w in ws), max(w[2] for w in ws), " ".join(w[3] for w in ws)))
        return sorted(out), False
    # scanned page → OCR
    try:
        import pytesseract
        from PIL import Image
        pix = page.get_pixmap(dpi=200)
        img = Image.open(io.BytesIO(pix.tobytes("png")))
        d = pytesseract.image_to_data(img, output_type=pytesseract.Output.DICT, lang=os.environ.get("OCR_LANG", "eng"))
        rows = {}
        for i, t in enumerate(d["text"]):
            if t.strip():
                rows.setdefault((d["block_num"][i], d["par_num"][i], d["line_num"][i]), []).append(
                    (d["top"][i] * 72 / 200, (d["top"][i] + d["height"][i]) * 72 / 200, t))
        out = [(min(r[0] for r in v), max(r[1] for r in v), " ".join(r[2] for r in v)) for v in rows.values()]
        return sorted(out), True
    except Exception:
        return [], True


@app.post("/extract")
async def extract(file: UploadFile = File(...), authorization: str = Header("")):
    if not TOKEN or authorization != f"Bearer {TOKEN}":
        raise HTTPException(401, "Unauthorized")
    data = await file.read()
    if len(data) > 40 * 1024 * 1024:
        raise HTTPException(413, "PDF too large")
    doc = fitz.open(stream=data, filetype="pdf")
    qs, cur, opt = [], None, -1
    for pno, page in enumerate(doc, start=1):
        lines, ocr = page_lines(page, False)
        for i, (y0, y1, text) in enumerate(lines):
            m = A_RE.match(text)
            if m and cur:
                cur["answer"] = "ABCD1234".index(m.group(1).upper()) % 4
                continue
            m = Q_RE.match(text)
            if m:
                if cur: cur["end"] = (pno, y0)
                cur = {"number": int(m.group(1)), "body": m.group(2), "options": [], "page": pno, "y0": y0, "ocr": ocr}
                qs.append(cur); opt = -1
                continue
            m = O_RE.match(text)
            if cur and m:
                opt = len(cur["options"]); cur["options"].append(m.group(2)); continue
            if cur:
                if opt >= 0: cur["options"][opt] += " " + text
                else: cur["body"] += " " + text
        if cur and "end" not in cur: cur["last_page_h"] = page.rect.height
    # crop each question's region as an image (diagrams, tables, equations stay as originals)
    result = []
    for q in qs:
        if len(q["options"]) < 2:
            continue
        while len(q["options"]) < 4: q["options"].append("")
        page = doc[q["page"] - 1]
        end_y = q["end"][1] if "end" in q and q["end"][0] == q["page"] else page.rect.height
        clip = fitz.Rect(0, max(q["y0"] - 4, 0), page.rect.width, min(end_y, page.rect.height))
        imgs = []
        has_graphics = bool(page.get_images(full=True)) or len(page.get_drawings()) > 15
        if has_graphics and clip.height > 20:
            imgs.append(base64.b64encode(page.get_pixmap(clip=clip, dpi=160).tobytes("png")).decode())
        result.append({"number": q["number"], "body": q["body"].strip(), "options": [o.strip() for o in q["options"][:4]],
                       "answer": q.get("answer"), "page": q["page"], "image_b64": imgs, "ocr": q["ocr"]})
    return {"count": len(result), "pages": len(doc), "questions": result}


@app.get("/health")
def health():
    return {"ok": True}
