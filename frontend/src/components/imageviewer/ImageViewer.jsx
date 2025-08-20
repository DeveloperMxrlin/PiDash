import { LazyLoadImage } from "react-lazy-load-image-component";
import "./ImageViewer.css";

const url = process.env.NODE_ENV === 'production' ? '/api' : '';

export default function ImageViewer({ file, directory }) {
    const path = `${directory.replace(/\/$/, '')}/${file.name}`;

    function isMediaFile(name) {
        return /\.(jpg|jpeg|png|gif|webp)$/i.test(name);
    }

    if(!isMediaFile(file.name)){
        return "No media file provided";
    }

    return (<>
        <LazyLoadImage
            src={`${url}/file/image/${path}`}
            alt={file.name}
            className="imageviewer-media"
            effect="blur"
            crossOrigin="use-credentials"
        />
    </>);
}