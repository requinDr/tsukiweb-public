import GalleryImage from "features/gallery/components/GalleryImage"
import { useGalleryViewer } from "features/gallery/hooks/useGalleryViewer"
import { useMemo } from "react"
import { settings, viewedScene } from "engine/settings"
import cg from "features/gallery/utils/gallery";


const GalleryTab = () => {
	const gallery: string[] = cg.getByGroup("pd")
	const [showViewer, viewer] = useGalleryViewer()

	const galleryUnlocked = useMemo(()=>
		settings.unlockEverything || viewedScene("pd_geccha2")
	, [settings.unlockEverything])

	return (
		<div className="gallery-container">
			{galleryUnlocked
			? gallery.map(img => 
					<GalleryImage
						key={img}
						image={img}
						onClick={() => showViewer(img, gallery)}
						nav-auto={1}
					/>
				)
			: Array.from({length: gallery.length}).map((_, index) =>
				<div key={index} className="placeholder" tabIndex={0} nav-auto={1} />
			)}
			{viewer}
		</div>
	)
}

export default GalleryTab