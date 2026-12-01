import { pickDefaultTranslation, type LanguagesType, type TranslationId } from "@tsukiweb/common/translation/lang"

// A missing field derives defaults. An explicit empty list disables cycling.
export function cleanLanguageCycle(raw: unknown, languages?: LanguagesType): TranslationId[] | undefined {
	if (!Array.isArray(raw)) return undefined
	const hasCatalog = languages && Object.keys(languages).length > 0
	return [...new Set(raw.filter((id): id is string =>
		typeof id === "string" && id.length > 0 && (!hasCatalog || Object.hasOwn(languages, id))))]
}

export function deriveDefaultLanguageCycle(
	languages: LanguagesType, current: TranslationId, locales: readonly string[] = [],
): TranslationId[] {
	const preferences = [...locales, "en"]
	const actual = Object.hasOwn(languages, current) ? current : pickDefaultTranslation(languages, preferences)
	if (!actual) return []
	if (actual !== "jp") return Object.hasOwn(languages, "jp") ? [actual, "jp"] : [actual]
	const {jp, ...others} = languages
	const second = pickDefaultTranslation<LanguagesType>(others, preferences)
	return second ? [actual, second] : [actual]
}

export function normalizeSceneFileId(label: string) {
	return /^s\d+a?$/.test(label) ? `s${label.slice(1).padStart(3, "0")}` : label
}

export function buildSceneUrl(directory: string, label: string, version: string) {
	return `${directory.replace(/\/+$/, "")}/${normalizeSceneFileId(label)}.txt?v=${version}`
}

export function parseValidatedSceneText(text: string, contentType: string | null, path: string) {
	const trimmed = text.trim()
	if (!trimmed)
		throw Error(`Empty scene file ${path}`)
	if (/text\/html|application\/xhtml/i.test(contentType ?? "") || /^<(?:!doctype\s+html|html)\b/i.test(trimmed))
		throw Error(`Unexpected HTML response for ${path}`)
	return trimmed.split(/\r?\n/)
}

export function getNextCycleLanguage(cycle: readonly TranslationId[], current: TranslationId): TranslationId | null {
	return cycle.length < 2 ? null : cycle[(cycle.indexOf(current) + 1) % cycle.length]
}

export class LanguageCycleResolver {
	#default: TranslationId[] = []

	resetDefaultAnchor() {
		this.#default = []
	}

	resolve(configured: unknown, languages: LanguagesType, current: TranslationId, locales: readonly string[] = []) {
		if (!Object.keys(languages).length) return []
		const custom = cleanLanguageCycle(configured, languages)
		if (custom) {
			this.resetDefaultAnchor()
			return custom
		}
		if (!this.#default.includes(current) || this.#default.some(id => !Object.hasOwn(languages, id)))
			this.#default = deriveDefaultLanguageCycle(languages, current, locales)
		return this.#default
	}
}
