import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { validate } from "../src/validate.mjs";

const load = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));

for (const f of readdirSync(new URL("../examples/", import.meta.url))) {
  test(`ejemplo válido: ${f}`, () => {
    assert.deepEqual(validate(load(`../examples/${f}`)), []);
  });
}
for (const f of readdirSync(new URL("../profiles/", import.meta.url))) {
  test(`perfil bien formado: ${f}`, () => {
    const sd = load(`../profiles/${f}`);
    assert.equal(sd.resourceType, "StructureDefinition");
    assert.equal(sd.fhirVersion, "4.0.1");
    assert.equal(sd.status, "draft");
    assert.equal(sd.experimental, true);
    assert.ok(sd.differential.element.length >= 5);
  });
}
test("rechaza alergia sin code", () => {
  const r = load("../examples/allergy-penicilina.json"); delete r.code;
  assert.ok(validate(r).some((e) => e.includes("code")));
});
test("rechaza status inválido", () => {
  const r = load("../examples/medicationrequest-paracetamol.json"); r.status = "inventado";
  assert.ok(validate(r).some((e) => e.includes("status")));
});
test("rechaza recurso sin etiqueta sintética", () => {
  const r = load("../examples/condition-hipertension.json"); r.meta.tag = [];
  assert.ok(validate(r).some((e) => e.includes("synthetic")));
});
test("rechaza resourceType no soportado", () => {
  assert.ok(validate({ resourceType: "Patient" }).length > 0);
});
test("rechaza coding sin system", () => {
  const r = load("../examples/condition-hipertension.json");
  r.code.coding = [{ code: "I10" }];
  assert.ok(validate(r).some((e) => e.includes("coding")));
});
