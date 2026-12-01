import { useEffect, useMemo, useRef } from 'react'
import '@features/gallery/styles/gallery.scss'
import * as m from "motion/react-m"
import { AnimatePresence, Variants } from 'motion/react'
import { TabsBar } from '@tsukiweb/common/ui-core'
import { CharId } from 'app/utils/types'
import GalleryImage, { GalleryTotal } from 'features/gallery/components/GalleryImage'
import { audio } from 'engine/audio'
import { useGalleryViewer } from 'features/gallery/hooks/useGalleryViewer'
import { useQueryParam } from '@tsukiweb/common/hooks'
import { CHARS } from 'app/utils/constants';
import { settings } from 'engine/settings';
import cg from 'features/gallery/utils/gallery';
import { useStrings } from 'translation/lang';
import { SCREEN } from 'app/utils/display';
import { useScreenAutoNavigate } from 'app/hooks';

const container: Variants = {
	hidden: { opacity: 0 },
	show: {
		opacity: 1,
		transition: {
			staggerChildren: 0.5
		}
	}
}

const isShown = (image: string) =>
	cg.isUnlocked(image) || settings.unlockEverything

const getImgDetails = (image: string) => {
	let alts: string[] = [image, ...cg.getAlts(image)]
	let shownAlts: string[] = alts.filter(isShown)
	
	// if a shown alt has some unlockIds, show them too
	shownAlts.forEach(alt => {
		const unlockIds = cg.getImg(alt).unlockIds || []
		unlockIds.forEach(unlockId => {
			if (!shownAlts.includes(unlockId))
				shownAlts = [...shownAlts, unlockId]
		})
	})

	return { alts, shownAlts }
}
const GalleryScreen = () => {
	useScreenAutoNavigate(SCREEN.GALLERY)
	const strings = useStrings()
	const [selectedTab, setSelectedTab] = useQueryParam<CharId>("tab", "ark")
	const rootRef = useRef<HTMLDivElement>(null)
	const [showViewer, viewer] = useGalleryViewer()

	const tabImages = useMemo(() =>
		cg.getByGroup(selectedTab)
			.filter(image => !cg.getImg(image).altOf)
			.map(image => ({ image, ...getImgDetails(image) }))
	, [selectedTab, settings.unlockEverything])

	const tabs = CHARS.map(char => ({
		label: strings.characters[char as CharId],
		value: char,
		audio: audio
	}))

	useEffect(() => {
		requestAnimationFrame(() => rootRef.current?.scrollTo({ top: 0, behavior: "instant" }))
	}, [selectedTab])

	return (
		<div id="gallery" ref={rootRef}>
			<TabsBar tabs={tabs} selected={selectedTab} setSelected={setSelectedTab} />
			<section>
				<AnimatePresence mode="popLayout">
					<m.div
						key={selectedTab}
						variants={container}
						initial="hidden"
						animate="show"
						exit="hidden"
						className="gallery-container">
						{tabImages.map(({image, alts, shownAlts}) => {
							const total = alts.length > 1 &&
								<GalleryTotal nbUnlocked={shownAlts.length} nbTotal={alts.length} />

							if (shownAlts.length > 0) {
								const mainImage = shownAlts[0]

								return (
									<GalleryImage
										key={image}
										image={mainImage}
										onClick={() => showViewer(mainImage, alts, shownAlts)}
										nav-auto={1}
									>
										{total}
									</GalleryImage>
								)
							}

							return (
								<div key={image} className="placeholder" tabIndex={0} nav-auto={1}>
									{total}
								</div>
							)
						})}
					</m.div>
				</AnimatePresence>
			</section>
			{viewer}
		</div>
	)
}

export default GalleryScreen