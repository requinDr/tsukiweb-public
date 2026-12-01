import classNames from "classnames"
import { imageSrc } from "translation/assets"
import cg from "../utils/gallery"

type GalleryImageProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
	image: string
}
const GalleryImage = ({image, children, ...props}: GalleryImageProps) => {
	const blurred = cg.shouldBlur(image)

	return (
		<button {...props}>
			<img
				src={imageSrc(image, 'thumb')}
				className={classNames("thumb", {"is-alternative": cg.getImg(image).altOf, blur: blurred})}
				alt={`Game CG ${image}`}
				draggable={false}
				fetchPriority={blurred ? 'low' : 'auto'}
			/>
			{children}
		</button>
	)
}

export default GalleryImage

type GalleryTotalProps = {
	nbUnlocked: number
	nbTotal: number
}
export const GalleryTotal = ({nbUnlocked, nbTotal}: GalleryTotalProps) => (
	<div className="alternative">
		{nbUnlocked}/{nbTotal}
	</div>
)