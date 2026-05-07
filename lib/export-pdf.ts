import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { ProductionEvent, computeEventProgress } from "@/types";

const STAGE_LABELS: Record<string, string> = {
  preproduction: "Preproducción",
  production: "Producción",
  postproduction: "Postproducción",
};

const STAGE_COLORS: Record<string, { primary: string; subtle: string; text: string }> = {
  preproduction: { primary: "#7F77DD", subtle: "#F0EFFB", text: "#4A44A0" },
  production: { primary: "#1D9E75", subtle: "#E8F7F3", text: "#0F6B4F" },
  postproduction: { primary: "#BA7517", subtle: "#FBF2E3", text: "#7D4E0F" },
};

const STATUS_LABELS: Record<string, string> = {
  verified: "Verificado",
  pending: "Pendiente",
  not_applicable: "No aplica",
};

const STATUS_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  verified: { bg: "#E8F7F3", text: "#0F6B4F", border: "#1D9E75" },
  pending: { bg: "#F4F4F8", text: "#687076", border: "#C8C8D8" },
  not_applicable: { bg: "#FBF2E3", text: "#7D4E0F", border: "#BA7517" },
};

const SHOOT_TYPE_LABELS: Record<string, string> = {
  interior: "Interior",
  exterior: "Exterior",
  mixed: "Mixto",
};

const LIGHT_CONDITION_LABELS: Record<string, string> = {
  day: "Día",
  night: "Noche",
  controlled: "Controlada",
};

function formatDate(dateStr: string): string {
  return new Date(dateStr + "T12:00:00").toLocaleDateString("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function buildHtml(event: ProductionEvent): string {
  const progress = computeEventProgress(event);
  const stage = STAGE_COLORS[event.stage] ?? STAGE_COLORS.preproduction;
  const stageLabel = STAGE_LABELS[event.stage] ?? event.stage;
  const pending = progress.total - progress.verified - progress.notApplicable;

  const categoriesHtml = event.checklist
    .map((cat) => {
      const catVerified = cat.items.filter((i) => i.status !== "pending").length;
      const catPct = cat.items.length === 0 ? 0 : Math.round((catVerified / cat.items.length) * 100);

      const itemsHtml = cat.items
        .map((item) => {
          const sc = STATUS_COLORS[item.status] ?? STATUS_COLORS.pending;
          const sl = STATUS_LABELS[item.status] ?? item.status;
          return `
          <tr class="item-row">
            <td class="item-name">${escapeHtml(item.name)}</td>
            <td class="item-status">
              <span class="status-badge" style="background:${sc.bg};color:${sc.text};border-color:${sc.border};">
                ${sl}
              </span>
            </td>
            <td class="item-note">${item.note ? escapeHtml(item.note) : '<span class="no-note">—</span>'}</td>
          </tr>`;
        })
        .join("");

      return `
        <div class="category-block">
          <div class="category-header" style="background:${stage.subtle};border-left:4px solid ${stage.primary};">
            <div class="category-title-row">
              <span class="category-name">${escapeHtml(cat.name)}</span>
              <span class="category-counter" style="color:${stage.text};">${catVerified}/${cat.items.length} · ${catPct}%</span>
            </div>
          </div>
          <table class="items-table">
            <thead>
              <tr>
                <th class="th-name">Ítem</th>
                <th class="th-status">Estado</th>
                <th class="th-note">Nota</th>
              </tr>
            </thead>
            <tbody>${itemsHtml}</tbody>
          </table>
        </div>`;
    })
    .join("");

  const progressBarWidth = Math.max(0, Math.min(100, progress.percentage));

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>Lista de Chequeo — ${escapeHtml(event.name)}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: -apple-system, Helvetica, Arial, sans-serif; font-size: 13px; color: #11181C; background: #fff; padding: 32px; }

  /* Header */
  .doc-header { border-bottom: 2px solid ${stage.primary}; padding-bottom: 16px; margin-bottom: 20px; }
  .app-label { font-size: 10px; font-weight: 600; color: ${stage.text}; letter-spacing: 1.5px; text-transform: uppercase; margin-bottom: 6px; }
  .event-title { font-size: 22px; font-weight: 700; color: #11181C; margin-bottom: 10px; }
  .meta-grid { display: flex; flex-wrap: wrap; gap: 10px 24px; margin-bottom: 12px; }
  .meta-item { display: flex; align-items: center; gap: 5px; font-size: 12px; color: #687076; }
  .meta-label { font-weight: 600; color: #11181C; }
  .stage-chip { display: inline-block; background: ${stage.subtle}; color: ${stage.text}; border: 1px solid ${stage.primary}40; border-radius: 6px; padding: 2px 10px; font-size: 11px; font-weight: 700; }

  /* Progress */
  .progress-section { background: ${stage.subtle}; border: 1px solid ${stage.primary}30; border-radius: 10px; padding: 14px 16px; margin-bottom: 24px; }
  .progress-title { font-size: 11px; font-weight: 700; color: ${stage.text}; letter-spacing: 0.8px; text-transform: uppercase; margin-bottom: 8px; }
  .progress-bar-bg { background: #E4E4EC; border-radius: 999px; height: 8px; overflow: hidden; margin-bottom: 8px; }
  .progress-bar-fill { background: ${stage.primary}; height: 8px; border-radius: 999px; width: ${progressBarWidth}%; }
  .progress-stats { display: flex; gap: 20px; font-size: 12px; }
  .stat-item { display: flex; flex-direction: column; gap: 2px; }
  .stat-value { font-size: 18px; font-weight: 700; color: ${stage.primary}; }
  .stat-label { font-size: 10px; color: #687076; text-transform: uppercase; letter-spacing: 0.5px; }
  .pct-big { font-size: 26px; font-weight: 800; color: ${stage.primary}; }

  /* Categories */
  .category-block { margin-bottom: 18px; border: 1px solid #E4E4EC; border-radius: 10px; overflow: hidden; page-break-inside: avoid; }
  .category-header { padding: 10px 14px; }
  .category-title-row { display: flex; justify-content: space-between; align-items: center; }
  .category-name { font-size: 14px; font-weight: 700; color: #11181C; }
  .category-counter { font-size: 12px; font-weight: 600; }

  /* Table */
  .items-table { width: 100%; border-collapse: collapse; }
  .items-table thead { background: #F4F4F8; }
  .items-table th { padding: 7px 12px; text-align: left; font-size: 10px; font-weight: 700; color: #687076; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #E4E4EC; }
  .th-name { width: 44%; }
  .th-status { width: 22%; }
  .th-note { width: 34%; }
  .item-row { border-bottom: 1px solid #F0F0F4; }
  .item-row:last-child { border-bottom: none; }
  .item-row:nth-child(even) { background: #FAFAFC; }
  .item-name { padding: 8px 12px; font-size: 12px; color: #11181C; }
  .item-status { padding: 8px 12px; }
  .item-note { padding: 8px 12px; font-size: 11px; color: #687076; font-style: italic; }
  .no-note { color: #C8C8D8; }
  .status-badge { display: inline-block; border: 1px solid; border-radius: 5px; padding: 2px 8px; font-size: 10px; font-weight: 700; white-space: nowrap; }

  /* Notes block */
  .notes-block { margin-top: 20px; border: 1px solid #E4E4EC; border-radius: 10px; padding: 14px 16px; }
  .notes-label { font-size: 11px; font-weight: 700; color: #687076; text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 8px; }
  .notes-text { font-size: 13px; color: #11181C; line-height: 1.6; white-space: pre-wrap; }

  /* Footer */
  .footer { margin-top: 32px; padding-top: 12px; border-top: 1px solid #E4E4EC; font-size: 10px; color: #9BA1A6; display: flex; justify-content: space-between; }
</style>
</head>
<body>

<div class="doc-header">
  <div class="app-label">VisuaVerso · Lista de Chequeo</div>
  <div class="event-title">${escapeHtml(event.name)}</div>
  <div class="meta-grid">
    <div class="meta-item"><span class="meta-label">Etapa:</span> <span class="stage-chip">${stageLabel}</span></div>
    <div class="meta-item"><span class="meta-label">Fecha:</span> ${formatDate(event.startDate)}${event.startTime ? " · " + event.startTime : ""}</div>
    ${event.endDate ? `<div class="meta-item"><span class="meta-label">Fin:</span> ${formatDate(event.endDate)}</div>` : ""}
    ${event.location ? `<div class="meta-item"><span class="meta-label">Lugar:</span> ${escapeHtml(event.location)}</div>` : ""}
    <div class="meta-item"><span class="meta-label">Tipo de rodaje:</span> ${SHOOT_TYPE_LABELS[event.shootType] ?? event.shootType}</div>
    <div class="meta-item"><span class="meta-label">Luz:</span> ${LIGHT_CONDITION_LABELS[event.lightCondition] ?? event.lightCondition}</div>
  </div>
</div>

<div class="progress-section">
  <div class="progress-title">Progreso general</div>
  <div class="progress-bar-bg"><div class="progress-bar-fill"></div></div>
  <div class="progress-stats">
    <div class="stat-item"><span class="pct-big">${progress.percentage}%</span><span class="stat-label">completado</span></div>
    <div class="stat-item"><span class="stat-value">${progress.verified}</span><span class="stat-label">Verificados</span></div>
    <div class="stat-item"><span class="stat-value">${progress.notApplicable}</span><span class="stat-label">No aplican</span></div>
    <div class="stat-item"><span class="stat-value">${pending}</span><span class="stat-label">Pendientes</span></div>
    <div class="stat-item"><span class="stat-value">${progress.total}</span><span class="stat-label">Total</span></div>
  </div>
</div>

${categoriesHtml}

${event.notes ? `
<div class="notes-block">
  <div class="notes-label">Notas del evento</div>
  <div class="notes-text">${escapeHtml(event.notes)}</div>
</div>` : ""}

<div class="footer">
  <span>VisuaVerso — Gestión de set audiovisual</span>
  <span>Generado el ${new Date().toLocaleDateString("es-MX", { day: "numeric", month: "long", year: "numeric" })}</span>
</div>

</body>
</html>`;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function exportChecklistToPdf(event: ProductionEvent): Promise<void> {
  const html = buildHtml(event);
  const { uri } = await Print.printToFileAsync({ html, base64: false });

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(uri, {
      mimeType: "application/pdf",
      dialogTitle: `Checklist — ${event.name}`,
      UTI: "com.adobe.pdf",
    });
  } else {
    await Print.printAsync({ uri });
  }
}
