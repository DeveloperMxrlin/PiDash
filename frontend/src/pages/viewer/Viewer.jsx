import React, { useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchFiles } from "../../api/files";

import { useRequireAuth } from "../../api/auth";
import LoadingOverlay from "../../components/loading/LoadingOverlay";
import Breadcrumbs from "../../components/breadcrumbs/Breadcrumbs";
import ImageViewer from "../../components/imageviewer/ImageViewer";
import FileViewer from "../../components/fileviewer/FileViewer";

import "react-lazy-load-image-component/src/effects/blur.css";
import "./Viewer.css";

export default function Viewer() {
  const { "*": rawPath } = useParams();
  const navigate = useNavigate();

  const auth = useRequireAuth();

  const segments = rawPath?.split("/") || [];
  const fileName = segments.pop();
  const dirPath = segments.join("/");

  const { data, isLoading, error } = useQuery({
    queryKey: ["files", dirPath],
    queryFn: () => fetchFiles(dirPath),
    staleTime: 5 * 60 * 1000,
  });

  const fileList = useMemo(() => {
    if (!data) return [];
    return data.entries
      .filter((entry) => entry.type === "file")
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [data]);

  const currentIndex = fileList.findIndex((f) => f.name === fileName);
  const currentFile = fileList[currentIndex];

  const goTo = (index) => {
    const next = fileList[index];
    if (next) {
      const newPath = `${dirPath}/${next.name}`;
      navigate(`/viewer/${newPath}`);
    }
  };

  function isMediaFile(name) {
    return /\.(jpg|jpeg|png|gif|webp)$/i.test(name);
  }

  if (isLoading) return "Laden..."
  if (error || currentIndex === -1) return "Error";

  return (
    <>
      <LoadingOverlay isLoading={isLoading} />
      <div className="viewer-page">
        <div className="viewer-head">
          <Breadcrumbs root="NAS" pathParam={rawPath} />
          <div className="menu">Menu</div>
        </div>
        <hr className="viewer-page-seperator" />
        <div className="viewer">
          {currentIndex > 0 && (
            <div className="nav-button left">
              <p>{fileList[currentIndex - 1].name}</p>
              <button onClick={() => goTo(currentIndex - 1)}>◀</button>
            </div>
          )}
          <div className="content">
            {
              isMediaFile(currentFile.name) ? <ImageViewer file={currentFile} directory={dirPath} /> : <FileViewer file={currentFile} directory={dirPath} />
            }
          </div>
          {currentIndex < fileList.length - 1 && (
            <div className="nav-button right">
              <p>{fileList[currentIndex + 1].name}</p>
              <button onClick={() => goTo(currentIndex + 1)}>▶</button>
            </div>
          )}
        </div>
      </div>
    </>
  );

  /*
    return (
      <div className="viewer">
        <div className="path-indicator">{`/${dirPath}/${currentFile.name}`}</div>
  
        <div className="image-container">
          <LazyLoadImage
            alt={currentFile.name}
            src={`http://192.168.178.43:1104/file/image/${dirPath}/${currentFile.name}`}
            effect="blur"
            className="main-image"
          />
        </div>
  
        {currentIndex > 0 && (
          <button className="nav-button left" onClick={() => goTo(currentIndex - 1)}>◀</button>
        )}
        {currentIndex < fileList.length - 1 && (
          <button className="nav-button right" onClick={() => goTo(currentIndex + 1)}>▶</button>
        )}
      </div>
    );
    */
}
