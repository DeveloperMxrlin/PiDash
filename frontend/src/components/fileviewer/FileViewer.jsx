
import { useQuery } from "@tanstack/react-query";
import { fetchFileContent } from "../../api/files"; // Importiere deine API-Funktion
import "./FileViewer.css";

export default function ImageViewer({ file, directory }) {
    const path = `${directory.replace(/\/$/, '')}/${file.name}`;
    const { data, error, isLoading, isFetching } = useQuery({
        queryKey: ["fileContent", path],
        queryFn: () => fetchFileContent(path),
        enabled: path.length > 0,
    });
    return (
        <div className="file-viewer">
            <pre>{data}</pre>
        </div>
    )
}