import { Router } from "wouter";
import AnimatedRoutes from '../../app/components/AnimatedRoutes';
import { getLocale, useStrings } from "../../translation/lang";
import AppEffects from "app/components/AppEffects";
import { Slide, ToastContainer } from "react-toastify";
import { CommonProvider } from "@tsukiweb/common/context";
import { assets, imageSrc } from "translation/assets";
import { useObserved, useObserver } from "@tsukiweb/common/utils/Observer";
import { settings } from "engine/settings";
import cg from "features/gallery/utils/gallery";
import { BADGES_DEFINES } from "features/flowchart/components/badges";

const LocaleSetter = () => {
	const strings = useStrings()
	useObserver(id => {
		if (id) {
			document.documentElement.lang = getLocale()
			assets.clear()
		}
	}, strings, 'id')

	return null
}

function App() {
	useObserved(settings, 'eroBlur')
	const strings = useStrings()
	return (
		<>
			<svg viewBox="0 0 0 0" style={{position:"absolute", height:0, width:0}}>{BADGES_DEFINES}</svg>
			<LocaleSetter />
			
			<CommonProvider config={{
				imageSrc: imageSrc,
				cg: {
					shouldBlur: cg.shouldBlur,
					shouldFrame: cg.isInGallery,
				},
				hints: {
					back: strings.back,
					confirm: strings["hint-confirm"],
					navigate: strings["hint-navigate"],
				},
			}}>
				<Router base={import.meta.env.BASE_URL}>
					<AppEffects>
						<AnimatedRoutes />
					</AppEffects>

					<ToastContainer
						transition={Slide}
						position="bottom-right"
						autoClose={3000}
						closeButton={false}
						pauseOnFocusLoss={false}
						draggable
						theme="dark" />
				</Router>
			</CommonProvider>
		</>
	)
}

export default App
