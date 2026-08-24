from fastapi import APIRouter, Response
from pydantic import BaseModel
from typing import Optional
from app.export.generator import PDFReportGenerator

router = APIRouter(prefix="/api/v1/export", tags=["export"])
generator = PDFReportGenerator()

class ExportPDFRequest(BaseModel):
    job_id: Optional[str] = "default"
    plan_id: Optional[str] = "default"

@router.post("/pdf")
async def export_pdf(req: ExportPDFRequest = ExportPDFRequest()):
    pdf_bytes = generator.generate(req.job_id, req.plan_id)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=UrbanCool_Executive_Report.pdf"}
    )
