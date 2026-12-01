import { Fragment, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import * as m from "motion/react-m"
import '@features/game/styles/game.scss';
import { HiMenu } from 'react-icons/hi';
import { useDefaultNavBack, useResettable } from '@tsukiweb/common/hooks';
import { ScriptPlayer } from 'engine/ScriptPlayer';
import type { PreparedScene } from 'engine/script-loader';
import { history } from 'engine/history';
import { isPDScene } from 'engine/utils';
import actions, { onAutoPlayStop, ShowLayers } from 'features/game/utils/window-actions';
import { settings } from 'engine/settings';
import { RatioContainer } from '@tsukiweb/common/ui-core';
import MenuLayer from 'features/game/components/layers/MenuLayer';
import SavesLayer from 'features/game/components/layers/SavesLayer';
import SkipLayer from 'features/game/components/layers/SkipLayer';
import { useGameInputs } from 'features/game/hooks/useGameInputs';
import { useQuickLanguageSwitch } from 'features/game/hooks/useQuickLanguageSwitch';
import { useScriptManager } from 'features/game/hooks/useScriptManager';
import GraphicsLayer from 'features/game/components/layers/GraphicsLayer';
import ChoicesLayer from 'features/game/components/layers/ChoicesLayer';
import ConfigLayer from 'features/game/components/layers/ConfigLayer';
import HistoryLayer from 'features/game/components/layers/HistoryLayer';
import TextLayer from 'features/game/components/layers/TextLayer';
import { SCREEN, displayMode } from 'app/utils/display';
import { useScreenAutoNavigate } from 'app/hooks';
import { InGameLayersHandler } from "@tsukiweb/common/utils/InGameLayersHandler";

let scriptInstanceCounter = 0

const Window = () => {
	useScreenAutoNavigate(SCREEN.WINDOW)
	const rootRef = useRef<HTMLDivElement>(null)
	useDefaultNavBack(()=>actionsHandler.back())
	const [skipPromptActive, setSkipPromptActive] = useState(false)
	const preparedScene = useRef<PreparedScene>(undefined)

	const [scriptState, resetScript] = useResettable(()=> {
		const s = new ScriptPlayer(history, preparedScene.current)
		preparedScene.current = undefined
		s.addEventListener('finish', (complete) => {
			if (complete) displayMode.screen = SCREEN.TITLE
		})
		if (s.graphics.bgAlign)
			displayMode.bgAlignment = s.graphics.bgAlign
		return { script: s, key: ++scriptInstanceCounter }
	})
	const script = scriptState.script
	const scriptRef = useRef(script)
	scriptRef.current = script
	const resetScriptRef = useRef(resetScript)
	resetScriptRef.current = resetScript

	const remountScript = useCallback((scene?: PreparedScene) => {
		const prev = scriptRef.current
		if (prev) {
			prev.removeEventListener('autoPlayStop', onAutoPlayStop)
			prev.stop()
		}
		preparedScene.current = scene
		resetScriptRef.current()
	}, [])

	const [layers] = useResettable(()=> new InGameLayersHandler({
		backgroundMenu: 'remove'
	}))
	useSyncExternalStore(layers.subscribe, layers.getSnapshot)
	const [actionsHandler] = useResettable(()=>
		new actions.UserActionsHandler(script, layers, remountScript)
	)

	const {
		triggerQuickSwitch,
		isSwitching,
		menuQuickSwitchDisabled,
	} = useQuickLanguageSwitch({
		rootRef,
		script,
		layers,
		remountScript,
		skipPromptActive,
	})

	useEffect(() => {
		actionsHandler.setQuickSwitchHandler(triggerQuickSwitch)
	}, [actionsHandler, triggerQuickSwitch])

	const show: ShowLayers = useMemo(() => {
		const isPd = isPDScene(script.currentLabel ?? "")
		const canSave = !script.singleScene
		return {
			graphics: true,
			history: true,
			flowchart: !script.extra && !isPd,
			save: canSave,
			load: true,
			config: true,
			title: true,
			qSave: canSave,
			qLoad: canSave,
			copyScene: true,
		}
	}, [script.currentLabel, script.extra, script.singleScene])

	useScriptManager({script, history, layers, actionsHandler})
	useGameInputs({rootRef, layers, actionsHandler, show})

	const handleBackConfig = useCallback(() => {
		layers.back()
	}, [layers])

	const topLayer = layers.topLayer

	return (
		<m.div
			className="page window" ref={rootRef}
			initial={{opacity: 0}}
			animate={{opacity: 1}}
			exit={{opacity: 0}}
			transition={{duration: 0.3}}>
			<Fragment key={scriptState.key}>
				<RatioContainer obj={settings} onClick={()=> actionsHandler.next()}>
					<GraphicsLayer script={script} />
					<TextLayer
						script={script}
						display={layers.text && (topLayer == 'text' || topLayer == 'menu')}
						isTopLayer={topLayer == 'text'}
					/>
				</RatioContainer>

				{!script.singleScene &&
					<ChoicesLayer
						script={script}
						display={layers.text && (topLayer == 'text' || topLayer == 'menu')}
						navigable={topLayer == 'text'}
					/>
				}
				<SkipLayer
					script={script}
					history={history}
					layers={layers}
					onActiveChange={setSkipPromptActive}
				/>

				<HistoryLayer
					display={layers.history || layers.flowchart}
					history={history}
					layers={layers}
					singleScene={script.singleScene}
					show={show}
					onRewind={remountScript}
				/>
			</Fragment>

			<SavesLayer
				mode={layers.save ? 'save' : layers.load ? 'load' : null}
				onBack={load => {
					layers.back()
					if (load) remountScript()
				}}
			/>
			
			<ConfigLayer
				display={layers.config}
				onBack={handleBackConfig}
			/>

			{layers.text &&
				<button className="menu-button"
					onClick={()=>{ layers.menu = true }}>
					<HiMenu />
				</button>
			}
			<MenuLayer
				display={layers.menu}
				show={show}
				script={script}
				layers={layers}
				qLoad={actionsHandler.quickLoad.bind(actionsHandler)}
				qSave={actionsHandler.quickSave.bind(actionsHandler)}
				quickSwitchLanguage={() => actionsHandler.quickSwitchLanguage("menu")}
				quickSwitchDisabled={menuQuickSwitchDisabled}
				quickSwitchBusy={isSwitching}
			/>
		</m.div>
	)
}

export default Window
