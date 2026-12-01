import { useState } from "react"
import { ImageViewer, ViewerSlide } from "@tsukiweb/common/ui-core"
import { audio } from "engine/audio"
import { imageSrc } from "translation/assets"
import cg from "../utils/gallery"


export function useGalleryViewer() {
	const [open, setOpen] = useState(false)
	const [content, setContent] = useState<{slides: ViewerSlide[], index: number}>({slides: [], index: 0})

	const show = (image: string, gallery: string[], unlocked = gallery) => {
		setContent({
			index: gallery.indexOf(image),
			slides: gallery.map(img => unlocked.includes(img)
				? { src: imageSrc(img, 'src'), thumb: imageSrc(img, 'thumb'), alt: img, source: cg.getImg(img).source }
				: { src: "", thumb: "" }
			),
		})
		setOpen(true)
	}

	const viewer = <ImageViewer open={open} {...content} onClose={() => setOpen(false)} audio={audio} />

	return [show, viewer] as const
}
