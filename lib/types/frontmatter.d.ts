export type SkillMdValidation = {
    valid: true;
    name: string;
    description: string;
} | {
    valid: false;
    reason: string;
};
/** Validate SKILL.md content against @deepseek-ai/dsh-skill-filesystem's discovery rules. */
export declare function validateSkillMdForDsh(raw: string): SkillMdValidation;
export interface NormalizeSkillMdOptions {
    localSkillName: string;
    fallbackDescription?: string;
    catalogId: string;
}
/**
 * Ensure SKILL.md satisfies DSH discovery rules (ADR-0003).
 * Preserves existing valid frontmatter untouched; normalizes missing/invalid fields while keeping body & extra keys.
 */
export declare function normalizeSkillMarkdownForDsh(raw: string, options: NormalizeSkillMdOptions): {
    content: string;
    changed: boolean;
    description: string;
};
