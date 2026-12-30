# fhir-uy (comunidad) — dato clínico puntual en FHIR R4 para Uruguay

> **No oficial.** Herramienta de comunidad, sin afiliación con AGESIC, HCEN ni MSP.
> Borrador experimental, **solo con datos sintéticos**. No usar con datos reales de
> pacientes ni presentarlo como conformidad con la guía oficial.

## Por qué

La Historia Clínica Electrónica Nacional (HCEN) conecta a los prestadores del
Sistema Nacional Integrado de Salud, pero el intercambio actual se basa en
documentos clínicos (CDA): para saber una alergia, una medicación o un
diagnóstico hay que revisar informes completos. El 6 de octubre de 2026 AGESIC
presentó una hoja de ruta para incorporar FHIR a la HCEN y facilitar la
consulta de información clínica específica — alergias, medicamentos o
diagnósticos — empezando con una prueba de concepto para validar la Guía de
Implementación FHIR de Uruguay [1]. En diciembre de 2026 se realizaron talleres
de prueba de intercambio FHIR entre 19 instituciones [2], y la guía oficial ya
existe como borrador de desarrollo v0.2.1 sobre FHIR R4 (4.0.1), con bloques
Core Uruguay y Guía HCEN [3].

Este paquete **no compite con esa guía**: es una fatia mínima y ejecutable para
que desarrolladores de la comunidad — en particular en la frontera
Brasil↔Uruguay (Santana do Livramento/Rivera), donde pacientes cruzan sistemas
a diario — puedan prototipar hoy la consulta estructurada de los tres datos
puntuales que la hoja de ruta nombra, mientras la guía oficial madura. Cuando
la guía oficial defina perfiles para estos recursos, estos borradores deben
alinearse o retirarse.

## Qué contiene

- `profiles/` — StructureDefinitions FHIR R4 (differential, `draft`,
  `experimental`) para `AllergyIntolerance`, `MedicationStatement`,
  `MedicationRequest` y `Condition`, con los elementos mínimos para consulta
  puntual marcados `mustSupport` y requeridos donde la ausencia vuelve el dato
  inutilizable (código, estado clínico, paciente).
- `examples/` — un ejemplo sintético por perfil (penicilina, enalapril,
  paracetamol, hipertensión), etiquetado `meta.tag = synthetic`.
- `src/validate.mjs` — validador local sin dependencias (Node ≥ 20): presencia
  de requeridos, enums FHIR R4 básicos, coding con `system+code`, referencia de
  paciente y etiqueta sintética. **No** es el validador oficial de HL7 ni valida
  terminología (SNOMED CT / CIE-10 / DNMA) contra servidores.
- `test/` — tests con `node:test`.

## Uso

```sh
npm test        # tests
npm run validate
```

## Interoperabilidad BR↔UY

Los perfiles usan sistemas internacionales (SNOMED CT, CIE-10) y la misma forma
FHIR R4 que Brasil adopta en la RNDS/FHIR BR Core, de modo que un resumen
puntual de frontera (alergias + medicación + diagnósticos) puede mapearse en
ambas direcciones sin traducción de modelo, solo de terminología local
(p. ej. DNMA en UY). Nada de esto afirma conformidad con RNDS ni con HCEN.

## Límites honestos

- Canonicals bajo `example.org`: son marcadores hasta que exista un dominio de
  comunidad; no son los canonicals oficiales (`fhir.hcen.gub.uy`).
- Sin ValueSets publicados: los bindings apuntan a ValueSets futuros.
- Sin validación terminológica, sin servidor FHIR, sin seguridad/consentimiento
  (en producción eso es de la plataforma HCEN y de cada prestador).
- Códigos de ejemplo ilustrativos; verificar contra SNOMED CT/DNMA antes de
  cualquier uso real.

## Fuentes

1. AGESIC, «Agesic presentó una hoja de ruta para avanzar hacia una historia
   clínica más ágil y conectada», 23/10/2026.
   https://www.gub.uy/agencia-gobierno-electronico-sociedad-informacion-conocimiento/comunicacion/noticias/agesic-presento-hoja-ruta-para-avanzar-hacia-historia-clinica-agil-conectada
2. AGESIC, «La HCEN avanza hacia un nuevo modelo de intercambio de información
   clínica», 28/12/2026.
   https://www.gub.uy/agencia-gobierno-electronico-sociedad-informacion-conocimiento/comunicacion/noticias/hcen-avanza-hacia-nuevo-modelo-intercambio-informacion-clinica
3. Guía de Implementación FHIR de Uruguay v0.2.1 (borrador, FHIR R4).
   https://agesic-uy.github.io/uy-fhir-ig/site/es/index.html
4. AGESIC, Historia Clínica Electrónica Nacional.
   https://www.gub.uy/agencia-gobierno-electronico-sociedad-informacion-conocimiento/historia-clinica-electronica-nacional
