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
	unlocked: boolean[]
}
export const GalleryTotal = ({unlocked}: GalleryTotalProps) => (
	<div className="alternative" role="img" aria-label={`${unlocked.filter(Boolean).length}/${unlocked.length}`}>
		{unlocked.map((isUnlocked, i) =>
			<span key={i} className={classNames("pip", { unlocked: isUnlocked })} />
		)}
	</div>
)