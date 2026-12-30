// Validador local mínimo (sin dependencias). No es el validador oficial HL7:
// chequea presencia/tipo de los elementos que los perfiles borrador exigen,
// enums FHIR R4 básicos y la etiqueta de dato sintético.
const RULES = {
  AllergyIntolerance: {
    profile: "uy-allergyintolerance",
    required: ["clinicalStatus", "verificationStatus", "category", "code", "patient"],
    enums: { type: ["allergy", "intolerance"], criticality: ["low", "high", "unable-to-assess"] },
    codeField: "code",
  },
  MedicationStatement: {
    profile: "uy-medicationstatement",
    required: ["status", "medicationCodeableConcept", "subject"],
    enums: { status: ["active", "completed", "entered-in-error", "intended", "stopped", "on-hold", "unknown", "not-taken"] },
    codeField: "medicationCodeableConcept",
  },
  MedicationRequest: {
    profile: "uy-medicationrequest",
    required: ["status", "intent", "medicationCodeableConcept", "subject"],
    enums: {
      status: ["active", "on-hold", "cancelled", "completed", "entered-in-error", "stopped", "draft", "unknown"],
      intent: ["proposal", "plan", "order", "original-order", "reflex-order", "filler-order", "instance-order", "option"],
    },
    codeField: "medicationCodeableConcept",
  },
  Condition: {
    profile: "uy-condition",
    required: ["clinicalStatus", "verificationStatus", "category", "code", "subject"],
    enums: {},
    codeField: "code",
  },
};

export function validate(resource) {
  const errors = [];
  if (!resource || typeof resource !== "object") return ["recurso no es un objeto JSON"];
  const rule = RULES[resource.resourceType];
  if (!rule) return [`resourceType no soportado: ${resource.resourceType ?? "(ausente)"}`];

  const profiles = resource.meta?.profile ?? [];
  if (!profiles.some((p) => p.endsWith(`/StructureDefinition/${rule.profile}`)))
    errors.push(`meta.profile debe declarar el perfil ${rule.profile}`);
  const tags = resource.meta?.tag ?? [];
  if (!tags.some((t) => t.code === "synthetic"))
    errors.push("meta.tag debe incluir code=synthetic (solo datos sintéticos)");

  for (const field of rule.required) {
    const v = resource[field];
    if (v === undefined || v === null || (Array.isArray(v) && v.length === 0))
      errors.push(`falta elemento requerido: ${field}`);
  }
  for (const [field, allowed] of Object.entries(rule.enums)) {
    if (resource[field] !== undefined && !allowed.includes(resource[field]))
      errors.push(`${field}='${resource[field]}' no es un valor FHIR R4 válido (${allowed.join("|")})`);
  }
  const code = resource[rule.codeField];
  if (code && !(code.coding?.length && code.coding.every((c) => c.system && c.code)))
    errors.push(`${rule.codeField}.coding debe tener system+code en cada coding`);
  const ref = resource.patient?.reference ?? resource.subject?.reference;
  if (ref !== undefined && !/^Patient\/.+/.test(ref))
    errors.push(`referencia de paciente inválida: ${ref}`);
  if (resource.resourceType === "AllergyIntolerance" && resource.category) {
    const ok = ["food", "medication", "environment", "biologic"];
    for (const c of resource.category) if (!ok.includes(c)) errors.push(`category='${c}' inválida`);
    for (const r of resource.reaction ?? [])
      if (!r.manifestation?.length) errors.push("reaction.manifestation es requerido si hay reaction");
  }
  return errors;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { readFileSync } = await import("node:fs");
  let failed = 0;
  for (const file of process.argv.slice(2)) {
    const errors = validate(JSON.parse(readFileSync(file, "utf8")));
    if (errors.length) { failed++; console.log(`✗ ${file}\n  - ${errors.join("\n  - ")}`); }
    else console.log(`✓ ${file}`);
  }
  process.exit(failed ? 1 : 0);
}
