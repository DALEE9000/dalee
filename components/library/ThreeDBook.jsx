import Image from 'next/image';
import styles from './ThreeDBook.module.css';

export default function ThreeDBook({ image, alt }) {
    return(
        <div className={styles['book']}>
            <Image
                width={240}
                height={400}
                unoptimized
                src={image}
                alt={alt}
            />
        </div>
    )
}