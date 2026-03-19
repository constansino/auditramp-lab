const form = document.querySelector("#audit-form");
const feeValue = document.querySelector("#feeValue");
const feeNote = document.querySelector("#feeNote");
const turnaroundValue = document.querySelector("#turnaroundValue");
const turnaroundNote = document.querySelector("#turnaroundNote");
const upsellValue = document.querySelector("#upsellValue");
const upsellNote = document.querySelector("#upsellNote");
const deliverableList = document.querySelector("#deliverableList");
const clauseList = document.querySelector("#clauseList");
const summaryOutput = document.querySelector("#summaryOutput");
const copyButton = document.querySelector("#copyButton");

const formatMoney = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);

const renderList = (target, items) => {
  target.innerHTML = "";

  items.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    target.appendChild(li);
  });
};

const updateAudit = () => {
  const clientName = document.querySelector("#clientName").value.trim() || "the client";
  const auditFocus =
    document.querySelector("#auditFocus").value.trim() ||
    "their requested site review";
  const projectValue = Number(document.querySelector("#projectValue").value) || 0;
  const auditHours = Number(document.querySelector("#auditHours").value) || 1;
  const auditDepth = Number(document.querySelector("#auditDepth").value);
  const surface = Number(document.querySelector("#surface").value);
  const urgency = Number(document.querySelector("#urgency").value);
  const includeLoom = document.querySelector("#includeLoom").checked;
  const includeBenchmarks = document.querySelector("#includeBenchmarks").checked;
  const includeRoadmap = document.querySelector("#includeRoadmap").checked;

  const baseRate = Math.max(135, projectValue * 0.048);
  const loomFactor = includeLoom ? 1.08 : 1;
  const benchmarkFactor = includeBenchmarks ? 1.09 : 1;
  const roadmapFactor = includeRoadmap ? 1.1 : 1;
  const subtotal =
    auditHours *
    baseRate *
    auditDepth *
    surface *
    urgency *
    loomFactor *
    benchmarkFactor *
    roadmapFactor;

  const feeFloor = Math.max(650, projectValue * 0.12);
  const auditFee = Math.ceil(Math.max(subtotal, feeFloor) / 25) * 25;

  let turnaround = "3 business days";
  let turnaroundDetail = "Standard audits should stay on a predictable, non-rushed window.";

  if (urgency >= 1.32) {
    turnaround = "48-hour rush";
    turnaroundDetail = "Rush timing should be explicit and priced, not implied.";
  } else if (auditDepth >= 1.34 || surface >= 1.28) {
    turnaround = "5 business days";
    turnaroundDetail = "Deeper reviews need room for evidence, screenshots, and prioritization.";
  }

  let upsellPath = "Fix sprint";
  let upsellDetail = "Offer a compact implementation sprint tied to the top issues found.";

  if (includeRoadmap || auditFee >= 1800) {
    upsellPath = "Implementation roadmap";
    upsellDetail = "Use the audit to set up a larger build phase with defined milestones.";
  } else if (surface >= 1.28) {
    upsellPath = "Monthly optimization";
    upsellDetail = "Multi-surface problems convert well into ongoing testing and refinement work.";
  }

  const deliverables = [
    `A paid audit quoted at ${formatMoney(auditFee)} with a ${turnaround.toLowerCase()} turnaround.`,
    "A prioritized issue list ranked by revenue impact, clarity, and implementation effort.",
    "A client-facing summary that converts findings into specific next-step decisions.",
  ];

  if (includeLoom) {
    deliverables.push("A recorded walkthrough so the review does not require extra live calls.");
  }

  if (includeBenchmarks) {
    deliverables.push("Reference examples or benchmark comparisons to anchor the recommendations.");
  }

  if (includeRoadmap) {
    deliverables.push("A follow-on roadmap that can be quoted as a separate implementation phase.");
  }

  const clauses = [
    "The audit covers diagnosis and recommendations, not hands-on fixes unless separately approved.",
    "Turnaround begins only after the client supplies access, links, and any relevant analytics context.",
    "One readout window is included; any extra workshops or revision cycles become a separate line item.",
  ];

  if (urgency >= 1.16) {
    clauses.push("Rush handling is billable and does not waive response-time boundaries on the client side.");
  }

  if (surface >= 1.14) {
    clauses.push("The quoted fee applies only to the listed pages, funnel steps, or assets under review.");
  }

  feeValue.textContent = formatMoney(auditFee);
  feeNote.textContent = `${auditHours} hours at a protected base rate of ${formatMoney(baseRate)} before depth and rush multipliers.`;
  turnaroundValue.textContent = turnaround;
  turnaroundNote.textContent = turnaroundDetail;
  upsellValue.textContent = upsellPath;
  upsellNote.textContent = upsellDetail;

  renderList(deliverableList, deliverables);
  renderList(clauseList, clauses);

  summaryOutput.value =
    `Client: ${clientName}\n` +
    `Audit focus: ${auditFocus}\n\n` +
    `Recommended audit fee: ${formatMoney(auditFee)}\n` +
    `Turnaround: ${turnaround}\n` +
    `Upsell path: ${upsellPath}\n\n` +
    `Delivery pack:\n- ${deliverables.join("\n- ")}\n\n` +
    `Boundary clauses:\n- ${clauses.join("\n- ")}\n\n` +
    `Suggested client note:\n` +
    `I would handle this as a paid audit rather than an unpaid quick review. ` +
    `The audit would be priced at ${formatMoney(auditFee)} and delivered within ${turnaround.toLowerCase()}. ` +
    `That package covers the requested review scope, a prioritized findings summary, and a defined next-step recommendation without rolling straight into unpaid implementation. ` +
    `Once approved, payment can be sent to 0xB3e9568A9cbB624403743340358c85CCce130893 and I will schedule the audit immediately.`;
};

form.addEventListener("submit", (event) => {
  event.preventDefault();
  updateAudit();
});

copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(summaryOutput.value);
    copyButton.textContent = "Copied";
  } catch (error) {
    copyButton.textContent = "Copy manually";
  }

  window.setTimeout(() => {
    copyButton.textContent = "Copy note";
  }, 1800);
});

updateAudit();
