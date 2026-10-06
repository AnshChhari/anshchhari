// Compact transport format for CelesTrak OMM (orbit mean-elements message) records.

export const OMM_FIELDS = [
  'OBJECT_NAME', 'OBJECT_ID', 'EPOCH', 'MEAN_MOTION', 'ECCENTRICITY', 'INCLINATION', 'RA_OF_ASC_NODE',
  'ARG_OF_PERICENTER', 'MEAN_ANOMALY', 'NORAD_CAT_ID', 'ELEMENT_SET_NO', 'REV_AT_EPOCH', 'BSTAR',
  'MEAN_MOTION_DOT', 'MEAN_MOTION_DDOT',
] as const

export type OmmRecord = Record<(typeof OMM_FIELDS)[number], string | number>

export type ConstellationPayload = {
  source: string
  sourceUrl: string
  fetchedAt: string // ISO time the data was downloaded from the source
  snapshot?: boolean // true when served from the bundled fallback file
  fields: readonly string[]
  rows: (string | number)[][]
}

export function compactOmm(records: Record<string, unknown>[]): (string | number)[][] {
  return records.map((r) => OMM_FIELDS.map((f) => r[f] as string | number))
}

export function expandOmm(payload: ConstellationPayload): OmmRecord[] {
  return payload.rows.map((row) => Object.fromEntries(payload.fields.map((f, i) => [f, row[i]])) as OmmRecord)
}
