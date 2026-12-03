import { parse as parseYaml, stringify as stringifyYaml } from 'yaml'
import { isValidLocalSkillName } from './path-safety.ts'

export type SkillMdValidation =
  | { valid: true; name: string; description: string }
  | { valid: false; reason: string }

interface ParsedFrontmatter {
  data: Record<string, unknown>
  body: string
}

function parseRawFrontmatter(raw: string): ParsedFrontmatter | undefined {
  const normalized = raw.replace(/\r\n/g, '\n')
  if (!normalized.startsWith('---\n')) return undefined
  const endIdx = normalized.indexOf('\n---', 4)
  if (endIdx < 0) return undefined
  const afterFence = endIdx + 4
  if (afterFence < normalized.length && normalized[afterFence] !== '\n') return undefined

  const yamlText = normalized.slice(4, endIdx)
  const parsed: unknown = parseYaml(yamlText)
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return undefined

  const bodyStart = afterFence < normalized.length ? afterFence + 1 : normalized.length
  return {
    data: parsed as Record<string, unknown>,
    body: normalized.slice(bodyStart),
  }
}

function nonEmptyString(data: Record<string, unknown>, key: string): string | undefined {
  const value = data[key]
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

/** Validate SKILL.md content against @deepseek-ai/dsh-skill-filesystem's discovery rules. */
export function validateSkillMdForDsh(raw: string): SkillMdValidation {
  let parsed: ParsedFrontmatter | undefined
  try {
    parsed = parseRawFrontmatter(raw)
  } catch (error) {
    return { valid: false, reason: `Invalid YAML frontmatter: ${error instanceof Error ? error.message : String(error)}` }
  }
  if (!parsed) {
    return { valid: false, reason: 'Missing YAML frontmatter.' }
  }
  const name = nonEmptyString(parsed.data, 'name')
  if (!name) {
    return { valid: false, reason: 'Frontmatter missing non-empty "name".' }
  }
  if (!isValidLocalSkillName(name)) {
    return { valid: false, reason: `Frontmatter name "${name}" is not valid kebab-case.` }
  }
  const description = nonEmptyString(parsed.data, 'description')
  if (!description) {
    return { valid: false, reason: 'Frontmatter missing non-empty "description".' }
  }
  return { valid: true, name, description }
}

export interface NormalizeSkillMdOptions {
  localSkillName: string
  fallbackDescription?: string
  catalogId: string
}

/**
 * Ensure SKILL.md satisfies DSH discovery rules (ADR-0003).
 * Preserves existing valid frontmatter untouched; normalizes missing/invalid fields while keeping body & extra keys.
 */
export function normalizeSkillMarkdownForDsh(
  raw: string,
  options: NormalizeSkillMdOptions,
): { content: string; changed: boolean; description: string } {
  const existingCheck = validateSkillMdForDsh(raw)
  if (existingCheck.valid && existingCheck.name === options.localSkillName) {
    return { content: raw, changed: false, description: existingCheck.description }
  }

  let data: Record<string, unknown> = {}
  let body = raw
  try {
    const parsed = parseRawFrontmatter(raw)
    if (parsed) {
      data = { ...parsed.data }
      body = parsed.body
    }
  } catch {
    data = {}
    body = raw
  }

  const existingDesc = nonEmptyString(data, 'description')
  const fallbackDesc = options.fallbackDescription?.trim()
  const description = existingDesc || fallbackDesc || `Skill installed from Skills.sh (${options.catalogId}).`

  const nextData: Record<string, unknown> = {
    ...data,
    name: options.localSkillName,
    description,
  }

  const serializedYaml = stringifyYaml(nextData, { lineWidth: 0 }).trimEnd()
  const normalizedBody = body.replace(/^\r?\n/, '')
  const content = `---\n${serializedYaml}\n---\n\n${normalizedBody}`
  return { content, changed: true, description }
}
