import type { ConfigType } from '../types';

export const DEFAULT_INDENT = '\t';
export const DEFAULT_LINE_ENDING = '\n';

export function applyFormattingDefaults<Config extends ConfigType>(config: Config): Config & { formatting: NonNullable<ConfigType['formatting']> } {
	const formatting = {
		indentation: config.formatting?.indentation ?? DEFAULT_INDENT,
		lineEnding: config.formatting?.lineEnding ?? DEFAULT_LINE_ENDING,
	};
	return { ...config, formatting };
}

export function getIndentation(config: ConfigType): string {
	return config.formatting?.indentation ?? DEFAULT_INDENT;
}

export function getLineEnding(config: ConfigType): string {
	return config.formatting?.lineEnding ?? DEFAULT_LINE_ENDING;
}

export interface FormatJsDocCommentOptions {
	indent?: string;
	singleLine?: boolean;
}

export function indentContinuationLines(value: string, indentation: string): string {
	return value.replace(/\r?\n/g, `\n${indentation}`);
}

/**
 * 转义 JSDoc 注释正文中的闭合标记，沿用仓库既有 `*\/` 约定避免提前闭合块注释。
 */
export function escapeJsDocText(text: string): string {
	return text.replace(/\*\//g, '*\\/');
}

/**
 * 统一按 CRLF/LF/CR 拆分多行 JSDoc 文本并转义每行中的 `*\/`。
 */
export function splitJsDocLines(text: string): string[] {
	return text.split(/\r?\n|\r/).map((line) => escapeJsDocText(line));
}

/**
 * 将单行或多行文本格式化为安全的 JSDoc 注释行数组。
 */
export function formatJsDocComment(input: string | string[], options: FormatJsDocCommentOptions = {}): string[] {
	const indent = options.indent ?? '';
	const values = Array.isArray(input) ? input : [input];
	const lines = values.flatMap((value) => splitJsDocLines(value));

	if (lines.length === 0) return [];

	if (options.singleLine !== false && lines.length === 1) {
		return [`${indent}/** ${lines[0]} */`];
	}

	return [`${indent}/**`, ...lines.map((line) => (line ? `${indent} * ${line}` : `${indent} *`)), `${indent} */`];
}
