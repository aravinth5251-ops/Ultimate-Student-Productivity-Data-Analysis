"""Automated ReportLab PDF report generator for individual student productivity analyses."""

from datetime import datetime
from pathlib import Path
from typing import Any, Dict

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import (
    Image,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

from backend.config import CHARTS_DIR, GENERATED_REPORTS_DIR


def _draw_page_number(canvas, doc):
    """Draw footer with report label and page number on every page."""
    canvas.saveState()
    canvas.setFont("Helvetica", 8.5)
    canvas.setFillColor(colors.HexColor("#64748B"))
    canvas.drawString(0.65 * inch, 0.45 * inch, "Student Productivity AI System – Automated Analytics Report")
    canvas.drawRightString(A4[0] - 0.65 * inch, 0.45 * inch, f"Page {doc.page}")
    canvas.restoreState()


def generate_student_pdf_report(
    student_id: int,
    student_data: Dict[str, Any],
    productivity_pred: Dict[str, Any],
    exam_pred: Dict[str, Any],
    cluster_info: Dict[str, Any],
    shap_info: Dict[str, Any],
    recommendations: list,
) -> Path:
    """Create a polished multi-section PDF report for a student using ReportLab."""
    out_path = GENERATED_REPORTS_DIR / f"student_{student_id}_report.pdf"
    doc = SimpleDocTemplate(
        str(out_path),
        pagesize=A4,
        leftMargin=0.65 * inch,
        rightMargin=0.65 * inch,
        topMargin=0.65 * inch,
        bottomMargin=0.72 * inch,
        title=f"Student Productivity Report - ID {student_id}",
    )

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "ReportTitle",
        parent=styles["Heading1"],
        fontSize=18,
        textColor=colors.HexColor("#0F172A"),
        spaceAfter=4,
    )
    subtitle_style = ParagraphStyle(
        "ReportSub",
        parent=styles["Normal"],
        fontSize=9.5,
        textColor=colors.HexColor("#475569"),
        spaceAfter=12,
    )
    h2_style = ParagraphStyle(
        "SectionH2",
        parent=styles["Heading2"],
        fontSize=12.5,
        textColor=colors.HexColor("#1E3A8A"),
        spaceBefore=12,
        spaceAfter=6,
    )
    body_style = ParagraphStyle(
        "BodyTxt",
        parent=styles["Normal"],
        fontSize=9.2,
        leading=13,
        textColor=colors.HexColor("#1E293B"),
        spaceAfter=6,
    )
    small_style = ParagraphStyle(
        "SmallTxt",
        parent=styles["Normal"],
        fontSize=8.3,
        leading=11.5,
        textColor=colors.HexColor("#334155"),
    )

    elements = []
    gen_date = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    # 1-4. Title, Generation Date, Student ID, Academic Level
    elements.append(Paragraph("Student Productivity AI System – Student Analysis Report", title_style))
    elements.append(
        Paragraph(
            f"Generated on: <b>{gen_date}</b> &nbsp;|&nbsp; Student ID: <b>#{student_id}</b> &nbsp;|&nbsp; "
            f"Academic Level: <b>{student_data['academic_level']}</b>",
            subtitle_style,
        )
    )

    # 6-8. Predicted Scores & Student Cluster Summary Box
    elements.append(Paragraph("1. Executive Prediction &amp; Cluster Summary", h2_style))
    summary_rows = [
        ["Metric", "Value", "Model / Reference Details"],
        [
            "Predicted Productivity Score",
            f"{productivity_pred['predicted_productivity_score']:.2f}",
            f"{productivity_pred['selected_model']} (Actual: {student_data['productivity_score']:.2f})",
        ],
        [
            "Predicted Exam Score",
            f"{exam_pred['predicted_exam_score']:.2f}",
            f"{exam_pred['selected_model']} (Actual: {student_data['exam_score']:.2f})",
        ],
        [
            "Assigned Student Cluster",
            cluster_info["cluster_name"],
            f"Cluster ID #{cluster_info['cluster_id']} (PCA: {cluster_info['pca_1']:.2f}, {cluster_info['pca_2']:.2f})",
        ],
    ]
    summary_table = Table(summary_rows, colWidths=[2.0 * inch, 1.8 * inch, 3.1 * inch])
    summary_table.setStyle(
        TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1E3A8A")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, -1), 9),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
            ("BACKGROUND", (0, 1), (-1, 1), colors.HexColor("#F8FAFC")),
            ("BACKGROUND", (0, 3), (-1, 3), colors.HexColor("#F8FAFC")),
            ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
            ("PADDING", (0, 0), (-1, -1), 6),
        ])
    )
    elements.append(summary_table)
    elements.append(Spacer(1, 8))

    # 5. Student Input Summary Table
    elements.append(Paragraph("2. Student Input Profile", h2_style))
    input_pairs = [
        ("Age / Gender", f"{student_data['age']} yrs / {student_data['gender']}", "Sleep Hours", f"{student_data['sleep_hours']:.2f} hrs/night"),
        ("Study Hours", f"{student_data['study_hours']:.2f} hrs/day", "Screen Time", f"{student_data['screen_time_hours']:.2f} hrs/day"),
        ("Self-Study Hours", f"{student_data['self_study_hours']:.2f} hrs/day", "Exercise Minutes", f"{student_data['exercise_minutes']} min/day"),
        ("Online Classes", f"{student_data['online_classes_hours']:.2f} hrs/day", "Caffeine Intake", f"{student_data['caffeine_intake_mg']} mg/day"),
        ("Social Media", f"{student_data['social_media_hours']:.2f} hrs/day", "Part-Time Job", "Yes" if int(student_data["part_time_job"]) == 1 else "No"),
        ("Gaming Hours", f"{student_data['gaming_hours']:.2f} hrs/day", "Upcoming Deadline", "Yes" if int(student_data["upcoming_deadline"]) == 1 else "No"),
        ("Focus Index", f"{student_data['focus_index']:.2f}", "Internet Quality", str(student_data["internet_quality"])),
        ("Burnout Level", f"{student_data['burnout_level']:.2f}", "Mental Health Score", f"{student_data['mental_health_score']} / 10"),
    ]
    profile_rows = [["Attribute", "Recorded Value", "Attribute", "Recorded Value"]] + [list(r) for r in input_pairs]
    profile_table = Table(profile_rows, colWidths=[1.55 * inch, 1.9 * inch, 1.55 * inch, 1.9 * inch])
    profile_table.setStyle(
        TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#0F172A")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, -1), 8.5),
            ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#CBD5E1")),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F8FAFC")]),
            ("PADDING", (0, 0), (-1, -1), 5),
        ])
    )
    elements.append(profile_table)

    # 9-10. SHAP Explanation & Top Contributing Features
    elements.append(Paragraph("3. Explainable AI (SHAP) – Top Contributing Features", h2_style))
    prod_shap = shap_info["productivity_explanation"]
    elements.append(
        Paragraph(
            f"Relative to the model's dataset baseline (<b>{prod_shap['baseline_value']:.2f}</b>), "
            f"Student #{student_id}'s predicted productivity score is <b>{prod_shap['predicted_value']:.2f}</b>. "
            "Below are the top factors driving this prediction:",
            body_style,
        )
    )
    shap_rows = [["Feature", "Value", "SHAP Impact", "Effect on Prediction"]]
    for item in prod_shap["top_contributors"][:7]:
        sign = "+" if item["shap_value"] >= 0 else ""
        shap_rows.append([
            item["feature"],
            str(item["feature_value"]),
            f"{sign}{item['shap_value']:.2f}",
            Paragraph(item["explanation"], small_style),
        ])
    shap_table = Table(shap_rows, colWidths=[1.6 * inch, 0.75 * inch, 0.95 * inch, 3.6 * inch])
    shap_table.setStyle(
        TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#3730A3")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, -1), 8.5),
            ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#CBD5E1")),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F8FAFC")]),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("PADDING", (0, 0), (-1, -1), 5),
        ])
    )
    elements.append(shap_table)

    # 11. Personalized Recommendations
    elements.append(Paragraph("4. Personalized Recommendations", h2_style))
    rec_rows = [["Category", "Priority", "Reason & Practical Action"]]
    for rec in recommendations:
        rec_rows.append([
            Paragraph(f"<b>{rec['category']}</b>", small_style),
            rec["priority"],
            Paragraph(f"<i>Reason:</i> {rec['reason']}<br/><i>Action:</i> {rec['recommendation']}", small_style),
        ])
    rec_table = Table(rec_rows, colWidths=[1.55 * inch, 0.75 * inch, 4.6 * inch])
    rec_table.setStyle(
        TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#065F46")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, -1), 8.5),
            ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#CBD5E1")),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F8FAFC")]),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("PADDING", (0, 0), (-1, -1), 5),
        ])
    )
    elements.append(rec_table)

    # 12. Relevant Charts (SHAP Waterfall + PCA Cluster)
    elements.append(Paragraph("5. Visual Diagnostics", h2_style))
    wf_prod = CHARTS_DIR / f"shap_waterfall_prod_{student_id}.png"
    pca_chart = CHARTS_DIR / "clustering_pca_2d.png"
    chart_cells = []
    if wf_prod.exists():
        chart_cells.append(Image(str(wf_prod), width=3.35 * inch, height=2.15 * inch))
    if pca_chart.exists():
        chart_cells.append(Image(str(pca_chart), width=3.35 * inch, height=2.15 * inch))
    if chart_cells:
        chart_table = Table([chart_cells], colWidths=[3.45 * inch] * len(chart_cells))
        chart_table.setStyle(TableStyle([("ALIGN", (0, 0), (-1, -1), "CENTER")]))
        elements.append(chart_table)
        elements.append(Spacer(1, 6))

    # 13-14. Short Interpretation & Disclaimer
    elements.append(Paragraph("6. Interpretation &amp; Methodological Disclaimer", h2_style))
    top_driver = prod_shap["top_contributors"][0]
    elements.append(
        Paragraph(
            f"<b>Interpretation:</b> Student #{student_id} falls within the <b>{cluster_info['cluster_name']}</b> "
            f"with a model-predicted productivity score of <b>{productivity_pred['predicted_productivity_score']:.2f}</b> "
            f"and exam score of <b>{exam_pred['predicted_exam_score']:.2f}</b>. The single strongest individual SHAP contributor "
            f"for productivity is <b>{top_driver['feature']}</b> ({'+' if top_driver['shap_value'] >= 0 else ''}{top_driver['shap_value']:.2f} pts).",
            body_style,
        )
    )
    elements.append(
        Paragraph(
            "<b>Disclaimer:</b> Predictions, cluster assignments, and SHAP attributions are derived statistically from historical "
            "observational patterns in the 5,000-row Student Productivity dataset. They represent model estimates rather than "
            "guaranteed outcomes or causal proof. Furthermore, <i>mental_health_score</i> is a self-reported survey number (1–10) "
            "and must not be treated as a medical or psychological diagnosis.",
            small_style,
        )
    )

    doc.build(elements, onFirstPage=_draw_page_number, onLaterPages=_draw_page_number)
    return out_path
