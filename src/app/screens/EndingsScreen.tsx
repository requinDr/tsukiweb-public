import '@features/endings/styles/endings.scss'
import moon from "@assets/images/moon.webp"
import { settings } from 'engine/settings'
import MainEnding from 'features/endings/components/MainEnding'
import Oshiete from 'features/endings/components/Oshiete'
import { noBb } from '@tsukiweb/common/utils/Bbcode'
import { useEclipseUnlocked } from "features/endings/hooks/useEclipseUnlocked";
import { endings, osiete, OsieteEnding } from "features/endings/utils/endings";
import { useStrings } from "translation/lang";
import { SCREEN } from "app/utils/display";
import { useScreenAutoNavigate } from "app/hooks";
import { PopoverProvider } from "@tsukiweb/common/flowchart";
import EndingPopover from "features/endings/components/EndingPopover";
import { getSceneGraph } from "engine/utils"

const EndingsScreen = () => {
	useScreenAutoNavigate(SCREEN.ENDINGS)
	const strings = useStrings()
	const { sawEclipse, eclipseUnlocked } = useEclipseUnlocked()

	return (
		<div id="endings">
			<section className="endings-list" style={{ "--locked-image": `url(${moon})` } as React.CSSProperties}>
				{Object.values(endings).map((ending, index) =>
					<MainEnding
						key={index}
						unlocked={settings.unlockEverything || Boolean(ending?.seen)}
						ending={{
							id: ending.char,
							char: strings.characters[ending.char],
							images: getSceneGraph(ending.scene),
							name: noBb(strings.scenario.routes[ending.char][ending.day]),
							type: strings.endings[ending.type],
							scene: ending.scene
						}}
						nav-auto={1}
					/>
				)}

				<MainEnding
					unlocked={sawEclipse || eclipseUnlocked}
					ending={{
						id: "eclipse",
						images: eclipseUnlocked ? {} : getSceneGraph("eclipse"),
						name: strings.extra.eclipse,
						scene: "eclipse"
					}}
					singleScene
					attention={eclipseUnlocked}
					nav-auto={1}
				/>
			</section>

			<section className="badendings">
				<h3>{strings.endings.osiete}</h3>
				<PopoverProvider renderContent={(item: OsieteEnding & {id: string}) => <EndingPopover ending={item} />}>
					<div className='badendings-list'>
						{Object.values(osiete).map((ending, index) =>
							<Oshiete
								key={index}
								unlocked={settings.unlockEverything || Boolean(ending?.seen)}
								ending={ending}
								number={index + 1}
								nav-auto={1}
							/>
						)}
					</div>
				</PopoverProvider>
			</section>
		</div>
	)
}

export default EndingsScreen