import { ComponentProps } from 'react';
import classNames from 'classnames';
import styles from './menu-actions-bar.module.scss';
import Ornament from "@assets/images/ornament-corner.svg"

const MenuActionsBar = ({ children, className, ...props }: ComponentProps<'div'>) => {
	return (
		<div role="toolbar" className={classNames(styles.bar, className)} {...props}>
			<img src={Ornament} alt="" className={styles.leftOrnament} />
			<img src={Ornament} alt="" className={styles.rightOrnament} />
			<div className={styles.content}>
				{children}
			</div>
		</div>
	)
}

export default MenuActionsBar