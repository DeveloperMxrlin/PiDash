import React, { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { fetchFiles } from "../../api/files";
import "./MinFileBrowser.css";

export default function FileBrowser({ onLoaded }) {
  const path = "";
  const navigate = useNavigate();
const url = process.env.NODE_ENV === 'production' ? '/api' : '';

  const { data, error, isLoading } = useQuery({
    queryKey: ["files", path],
    queryFn: () => fetchFiles(path),
    keepPreviousData: true,
  });

  useEffect(() => {
    if (!isLoading) {
      onLoaded?.();
    }
  }, [isLoading]);

  if (isLoading) return <p>Loading...</p>;
  if (error) return <p>Error: {error.message}</p>;

  function buildNewPath(currentPath, entryName) {
    if (!currentPath) return entryName;
    return `${currentPath.replace(/\/$/, "")}/${entryName}`;
  }

  function isMediaFile(name) {
    return /\.(jpg|jpeg|png|gif|webp)$/i.test(name);
  }

  return (
    <div className="scroll-container">
      {data?.entries.map((entry) => {
        const newPath = buildNewPath(path, entry.name);
        const isMedia = entry.type === "file" && isMediaFile(entry.name);

        return (
          <div
            key={entry.name}
            className={`item ${entry.type}`}
            onClick={() => {
              if (entry.type === "folder") {
                navigate(`/filebrowser/${newPath}`);
              } else if (isMedia) {
                navigate(`/imageviewer/${newPath}`);
              } else {
                navigate(`/fileviewer/${newPath}`);
              }
            }}
          >
            <div className="icon">
              {isMedia &&
                <img
                  src={`${url}/file/image/${newPath}`}
                  alt={entry.name}
                  className="media"
                  effect="blur"
                  crossOrigin="use-credentials"
                />}
            </div>
            <div className="name">{entry.name}</div>
          </div>
        );
      })}
    </div>
  );
}
