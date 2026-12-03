import type { Context } from '@deepseek-ai/cordis';
export declare const name = "dsh-skills-manager";
export interface Config {
    dshHome?: string;
}
export declare function apply(ctx: Context, config?: Config): void;
