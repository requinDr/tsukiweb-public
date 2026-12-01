import { type MouseEvent, useEffect, useLayoutEffect, useRef } from "react"
import { MdArrowDownward, MdArrowUpward, MdCheckBox, MdCheckBoxOutlineBlank } from "react-icons/md"
import { Button } from "@tsukiweb/common/ui-core"
import { sortTranslations, TranslationId } from "@tsukiweb/common/translation/lang"
import { useObserved } from "@tsukiweb/common/utils/Observer"
import { polyfillCountryFlagEmojis } from "@tsukiweb/common/utils/flagsPolyfill"
import { audio } from "engine/audio"
import { settings } from "engine/settings"
import { languages, resetLanguageCycleDefault, resolveActiveLanguageCycle, useStrings } from "translation/lang"

const QuickLanguageCycleConfig = () => {
	const strings = useStrings()
	const [configuredCycle] = useObserved(settings, "languageCycle")
	const pendingFocus = useRef<HTMLButtonElement>(null)

	useLayoutEffect(() => {
		const focus = pendingFocus.current
		pendingFocus.current = null
		if (focus && (document.activeElement === focus || document.activeElement === document.body)) {
			const target = focus.disabled
				? focus.parentElement?.querySelector<HTMLButtonElement>("button:not(:disabled)")
				: focus
			target?.focus()
		}
	}, [configuredCycle])

	useEffect(() => {
		polyfillCountryFlagEmojis()
	}, [])

	const selectedIds = resolveActiveLanguageCycle()

	const otherIds = sortTranslations(languages, ["ja", ...navigator.languages])
		.map(([id]) => id).filter(id => !selectedIds.includes(id))

	const toggleLanguage = (id: TranslationId) => {
		const index = selectedIds.indexOf(id)
		const next = index >= 0
			? selectedIds.filter(langId => langId !== id)
			: [...selectedIds, id]
		settings.languageCycle = next
	}

	const moveLanguage = (id: TranslationId, delta: -1 | 1, button: HTMLButtonElement) => {
		const index = selectedIds.indexOf(id)
		const targetIndex = index + delta
		if (index < 0 || targetIndex < 0 || targetIndex >= selectedIds.length)
			return
		const next = [...selectedIds]
		;[next[index], next[targetIndex]] = [next[targetIndex], next[index]]
		if (document.activeElement === button)
			pendingFocus.current = button
		settings.languageCycle = next
	}

	return (
		<div
			className="quick-lang-cycle"
			role="group"
			aria-label={strings.config["language-cycle"]}
		>
			<div className="quick-lang-list">
				{[...selectedIds, ...otherIds].map((id, index) => {
					const selected = index < selectedIds.length
					const dispName = languages[id]["display-name"]
					return (
						<div key={id} className="quick-lang-row">
							<Button
								role="checkbox"
								aria-checked={selected}
								variant="select"
								active={selected}
								className="config-btn cycle-toggle flag"
								audio={audio}
								clickSound="impact"
								nav-auto={1}
								onClick={() => toggleLanguage(id)}
							>
								{selected ? <MdCheckBox aria-hidden className="check-icon" />
									: <MdCheckBoxOutlineBlank aria-hidden className="check-icon" />}
								{selected && <span className="cycle-order" aria-hidden>{index + 1}</span>}
								<span className="cycle-label">{dispName}</span>
							</Button>
							{selected && <div className="cycle-order-btns">
								<Button
									variant="select"
									className="cycle-move"
									audio={audio}
									clickSound="impact"
									nav-auto={1}
									disabled={index === 0}
									title={strings.config["language-cycle-move-up"]}
									aria-label={`${strings.config["language-cycle-move-up"]}: ${dispName}`}
									onClick={(event: MouseEvent<HTMLButtonElement>) => moveLanguage(id, -1, event.currentTarget)}
								>
									<MdArrowUpward aria-hidden />
								</Button>
								<Button
									variant="select"
									className="cycle-move"
									audio={audio}
									clickSound="impact"
									nav-auto={1}
									disabled={index === selectedIds.length - 1}
									title={strings.config["language-cycle-move-down"]}
									aria-label={`${strings.config["language-cycle-move-down"]}: ${dispName}`}
									onClick={(event: MouseEvent<HTMLButtonElement>) => moveLanguage(id, 1, event.currentTarget)}
								>
									<MdArrowDownward aria-hidden />
								</Button>
							</div>}
						</div>
					)
				})}
			</div>

			{configuredCycle !== undefined && (
				<div className="quick-lang-actions">
					<Button
						className="cycle-reset-btn"
						audio={audio}
						clickSound="impact"
						nav-auto={1}
						onClick={resetLanguageCycleDefault}
					>
						{strings.config.default}
					</Button>
				</div>
			)}
		</div>
	)
}

export default QuickLanguageCycleConfig
