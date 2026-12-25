import { memo, useCallback, useLayoutEffect, useRef } from 'react';
import classNames from 'classnames';
import { HintsBar, TitleMenuButton } from '@tsukiweb/common/ui-core';
import { audio } from 'engine/audio';
import Flowchart from 'features/flowchart/components/Flowchart';
import { playScene } from 'engine/savestates';
import { useStrings } from 'translation/lang';
import PageElement from '../history/PageElement';
import { ProgressPanel } from '../shared/ProgressPanel';
import { History } from 'engine/history';
import { InGameLayersHandler } from "@tsukiweb/common/utils/InGameLayersHandler";
import { LabelName, SceneName } from 'app/utils/types';
import { settings } from 'engine/settings';
import { dialog } from '@tsukiweb/common/ui-core/components/ModalPrompt';


type Props = {
	display: boolean
	history: History
	onRewind: VoidFunction
	layers: InGameLayersHandler
	singleScene?: boolean
	show?: Partial<{
		flowchart: boolean
	}>
	divProps?: React.HTMLProps<HTMLDivElement>
}
const HistoryLayer = ({ display, history, onRewind, layers, singleScene = false, show, divProps }: Props) => {
	const strings = useStrings()
	const rootRef = useRef<HTMLDivElement>(null)

	const handleClose = useCallback(()=> {
		layers.back()
	}, [layers])

	const setLayer = useCallback((layer: 'history' | 'flowchart')=> {
		layers[layer] = true
	}, [layers])

	const loadPage = useCallback((index: number)=> {
		history.onPageLoad(index)
		handleClose()
		onRewind()
	}, [handleClose, history, onRewind])

	const loadScene = useCallback((label: LabelName)=> {
		if (singleScene) {
			playScene(label, { singleScene: true, viewedOnly: false })
		} else {
			history.onSceneLoad(label)
		}
		handleClose()
		onRewind()
	}, [singleScene, handleClose, history, onRewind])
	
	return (
		<div
			id="layer-history"
			{...divProps}
			className={classNames("layer", {"show": display}, divProps?.className)}
			aria-hidden={!display}
			ref={rootRef}>
			{layers.history && history.pagesLength > 0 ?
				<HistoryTab key={history.lastPage.page}
					history={history}
					onPageSelect={loadPage}
				/>
			: layers.flowchart ?
				<FlowchartTab key={history.lastScene.label}
					history={history}
					onSceneSelect={loadScene}
					sceneReplay={singleScene}
				/>
			: null
			}

			{(layers.history || layers.flowchart) &&
				<HintsBar className="history-footer" audio={audio} onBack={handleClose}>
					{show?.flowchart && <>
						<TitleMenuButton
							audio={audio}
							active={layers.history}
							className={classNames("history-tab", { active: layers.history })}
							onClick={() => setLayer('history')}
							nav-x={-1} nav-y={10000}
						>
							{strings.menu.history}
						</TitleMenuButton>
						<TitleMenuButton
							audio={audio}
							active={layers.flowchart}
							className={classNames("history-tab", { active: layers.flowchart })}
							onClick={() => setLayer('flowchart')}
							nav-x={0} nav-y={10000}
						>
							{strings.extra.scenes}
						</TitleMenuButton>
					</>}
				</HintsBar>
			}
		</div>
	)
}

export default memo(HistoryLayer)


type HistoryTabProps = {
	history: History
	onPageSelect: (pageIndex: number) => void
}
const HistoryTab = ({
		history,
		onPageSelect
	}: HistoryTabProps) => {
	const containerRef = useRef<HTMLDivElement>(null)
	const pagesArray = Array.from(history.allPages)
	const [ratioWidth, ratioHeight] = settings.fixedRatio.split('/').map(Number)
	const gameTextWidth = ratioWidth ? `min(100%, calc(${100 * ratioWidth / ratioHeight}svh - 12cqmin))` : undefined

	useLayoutEffect(() => {
		if (containerRef.current) {
			const { scrollHeight, clientHeight } = containerRef.current
			containerRef.current.scrollTo({ 
				top: scrollHeight - clientHeight,
				behavior: 'instant' 
			})
		}
	}, [history.pagesLength])

	const handlePageClick = (index: number) => {
		onPageSelect(index)
	}

	return (
		<div id="history" className="scroll-container" ref={containerRef}>
			<div className="text-container" style={{ minHeight: "calc(100% + 2px)", width: gameTextWidth }}>
				{pagesArray.map((page, i) =>
					<PageElement key={i} history={history} content={page}
						onLoad={() => handlePageClick(i)}
						navY={i - history.pagesLength}
					/>
				)}
			</div>
		</div>
	)
}

type FlowchartTabProps = {
	history: History
	sceneReplay: boolean
	onSceneSelect: (label: LabelName)=>void
}
const FlowchartTab = ({ history, sceneReplay, onSceneSelect }: FlowchartTabProps) => {
	const strings = useStrings()

	const handleSceneSelect = useCallback(async (id: SceneName)=> {
		if (!sceneReplay && !await dialog.confirm({
			text: strings.history["load-warning"],
			labelYes: strings.yes,
			labelNo: strings.no,
		})) return
		onSceneSelect(id)
	}, [sceneReplay, onSceneSelect, strings])

	return (
		<div id="flowchart-progress" className="scroll-container">
			{!sceneReplay && settings.flowchartBadges && (
				<div className="progress-container">
					<ProgressPanel script={history.script!}/>
				</div>
			)}
			<div className="flowchart-container">
				<Flowchart
					history={sceneReplay ? undefined : history}
					onSceneClick={handleSceneSelect}
					mode={sceneReplay ? 'viewer' : 'playthrough'}
					currentScene={history.lastScene?.label}
					topInset={!sceneReplay && settings.flowchartBadges ? 44 : 0}
				/>
			</div>
		</div>
	)
}