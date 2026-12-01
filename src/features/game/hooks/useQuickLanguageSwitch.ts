import { createElement, type RefObject, useEffect, useRef, useState } from "react"
import { toast } from "react-toastify"
import { InGameLayersHandler } from "@tsukiweb/common/utils/InGameLayersHandler"
import type { TranslationId } from "@tsukiweb/common/translation/lang"
import { useObserved } from "@tsukiweb/common/utils/Observer"
import { polyfillCountryFlagEmojis } from "@tsukiweb/common/utils/flagsPolyfill"
import { SCREEN, displayMode } from "app/utils/display"
import type { LabelName } from "app/utils/types"
import { ScriptPlayer } from "engine/ScriptPlayer"
import { preflightTargetScene, type PreparedScene } from "engine/script-loader"
import { settings } from "engine/settings"
import { commitPreparedLanguage, isLanguageLoaded, languages, prepareLanguage, resolveActiveLanguageCycle, useStrings } from "translation/lang"
import { getNextCycleLanguage } from "translation/quickLanguage"

export type QuickSwitchSource = "key" | "menu"

const QUICK_LANGUAGE_TIMEOUT_MS = 4000

async function prepareQuickSwitch(id: TranslationId, label: LabelName) {
	const controller = new AbortController()
	let timeout: ReturnType<typeof setTimeout> | undefined
	const deadline = new Promise<never>((_, reject) => {
		timeout = setTimeout(() => reject(Error("Language switch timed out")), QUICK_LANGUAGE_TIMEOUT_MS)
	})
	try {
		const preparation = prepareLanguage(id, controller.signal).then(async translation => ({
			translation,
			scene: await preflightTargetScene(translation["scripts-dir"], label, controller.signal),
		}))
		return await Promise.race([preparation, deadline])
	} finally {
		clearTimeout(timeout)
		controller.abort()
	}
}

function getSwitchablePage(script: ScriptPlayer) {
	const block = script.currentBlock
	if (!block?.loaded || !script.history.pagesLength)
		return
	const page = script.history.lastPage
	if (page.label === script.currentLabel && page.page === block.pageIndex)
		return page.page
}

function notifySwitch(message: string, failed = false) {
	const toastId = "quick-lang-toast"
	const type = failed ? "warning" : "default"
	const options = { autoClose: failed ? 1800 : 1200, pauseOnHover: false, hideProgressBar: true }
	polyfillCountryFlagEmojis()
	const content = createElement("span", { className: "flag" }, message)
	if (toast.isActive(toastId))
		toast.update(toastId, { ...options, type, render: content, delay: 0 })
	else
		toast(content, { ...options, type, toastId })
}

type Params = {
	rootRef: RefObject<HTMLDivElement | null>
	script: ScriptPlayer
	layers: InGameLayersHandler
	remountScript: (scene?: PreparedScene) => void
	skipPromptActive: boolean
}

export function useQuickLanguageSwitch({ rootRef, script, layers, remountScript, skipPromptActive }: Params) {
	const strings = useStrings()
	useObserved(settings, "languageCycle")
	const pending = useRef(false)
	const [isSwitching, setSwitching] = useState(false)
	const skip = useRef(skipPromptActive)
	skip.current = skipPromptActive

	const loadedId = strings.id
	const previousId = useRef(loadedId)
	useEffect(() => {
		if (loadedId && previousId.current && previousId.current !== loadedId)
			remountScript()
		previousId.current = loadedId
	}, [loadedId, remountScript])

	const triggerQuickSwitch = (source: QuickSwitchSource) => {
		const root = rootRef.current
		const block = script.currentBlock
		const label = script.currentLabel
		const cycle = resolveActiveLanguageCycle()
		const next = getNextCycleLanguage(cycle, loadedId)
		const allowed = () => root?.isConnected && displayMode.screen === SCREEN.WINDOW
			&& script.history.script === script && block === script.currentBlock
			&& strings.id === loadedId && settings.language === loadedId
			&& !skip.current && !document.querySelector("dialog[open]")
			&& layers.topLayer === (source === "key" ? "text" : "menu")
		if (!next || !root || !label || !loadedId || pending.current || !isLanguageLoaded() ||
			!allowed() || getSwitchablePage(script) === undefined)
			return false
		const focused = document.activeElement
		if (source === "key" && (focused?.matches("input, textarea, select") ||
			(focused instanceof HTMLElement && focused.isContentEditable)))
			return false

		pending.current = true
		setSwitching(true)
		void (async () => {
			try {
				const {translation, scene} = await prepareQuickSwitch(next, label)
				const page = getSwitchablePage(script)
				if (!allowed() || page === undefined)
					return
				if (scene && !script.hasPage(scene, page))
					throw Error("Current page is unavailable in the target language")
				commitPreparedLanguage(translation)
				previousId.current = next
				remountScript(scene)
				notifySwitch(languages[next]["display-name"])
			} catch {
				if (allowed())
					notifySwitch(strings.game["toast-language-fail"], true)
			} finally {
				pending.current = false
				if (root.isConnected)
					setSwitching(false)
			}
		})()
		return true
	}

	return {
		triggerQuickSwitch,
		isSwitching,
		menuQuickSwitchDisabled: skipPromptActive || !layers.text || !isLanguageLoaded() ||
			getSwitchablePage(script) === undefined || resolveActiveLanguageCycle().length < 2,
	}
}
