import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchFiles } from "../../api/files";
import { LazyLoadImage } from "react-lazy-load-image-component";
import "./FileBrowserPage.css";
import "react-lazy-load-image-component/src/effects/blur.css";

import { useRequireAuth } from "../../api/auth";
import Breadcrumbs from "../../components/breadcrumbs/Breadcrumbs";
import Directory from "../../components/icon/Directory";
import File from "../../components/icon/File";
import LoadingOverlay from "../../components/loading/LoadingOverlay";

export default function FileBrowserPage() {
  const { "*": pathParam = "" } = useParams();
  const [viewMode, setViewMode] = useState("grid");
  const navigate = useNavigate();
const url = process.env.NODE_ENV === 'production' ? '/api' : '';

  const auth = useRequireAuth();

  const { data, error, isLoading } = useQuery({
    queryKey: ["files", pathParam],
    queryFn: () => fetchFiles(pathParam),
    keepPreviousData: true,
  });

  // State für Custom Context Menü
  const [contextMenu, setContextMenu] = useState({
    visible: false,
    x: 0,
    y: 0,
    targetEntry: null, // Optional: um zu wissen, auf welches Element geklickt wurde
  });

  // Kontextmenü anzeigen bei Rechtsklick
  function handleContextMenu(event) {
    event.preventDefault();

    // Optional: Check ob Rechtsklick auf ein bestimmtes Element (z.B. Datei/Ordner) war
    let targetEntry = null;
    let el = event.target;
    while (el && !el.classList?.contains("item") && el !== event.currentTarget) {
      el = el.parentElement;
    }
    if (el && el.classList?.contains("item")) {
      const name = el.getAttribute("data-name");
      const type = el.getAttribute("data-type");
      targetEntry = { name, type };
    }

    setContextMenu({
      visible: true,
      x: event.pageX,
      y: event.pageY,
      targetEntry,
    });
  }

  // Kontextmenü schließen bei Klick außerhalb
  useEffect(() => {
    function handleClick() {
      if (contextMenu.visible) {
        setContextMenu({ ...contextMenu, visible: false, targetEntry: null });
      }
    }
    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, [contextMenu]);

  function formatDate(dateStr) {
    return new Date(dateStr).toLocaleString();
  }

  function formatSize(bytes) {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  }

  function isMediaFile(name) {
    return /\.(jpg|jpeg|png|gif|webp)$/i.test(name);
  }

  // Beispiel: Action Handler fürs Kontextmenü
  function handleContextMenuAction(action) {
    alert(`Action "${action}" ausgeführt auf: ${contextMenu.targetEntry?.name || "kein Eintrag"}`);
    setContextMenu({ ...contextMenu, visible: false, targetEntry: null });
  }

  const isOnFile = !!contextMenu.targetEntry;

  return (
    <>
      <LoadingOverlay isLoading={isLoading} />
      <div
        className="filebrowser-page"
        onContextMenu={handleContextMenu}
        style={{ position: "relative" }} // wichtig für absolut positioniertes Menü
      >
        <div className="filebrowser-head">
          <Breadcrumbs root="NAS" pathParam={pathParam} />
          <div className="view-toggle">
            <button
              className={viewMode === "grid" ? "active" : ""}
              onClick={() => setViewMode("grid")}
            >
              Grid
            </button>
            <button
              className={viewMode === "list" ? "active" : ""}
              onClick={() => setViewMode("list")}
            >
              List
            </button>
          </div>
        </div>
        <hr className="filebrowser-page-seperator" />
        <div
          className={
            viewMode === "grid"
              ? "filebrowser grid-view"
              : "filebrowser list-view"
          }
        >
          {data?.entries.map((entry) => {
            const newPath = pathParam ? `${pathParam}/${entry.name}` : entry.name;
            const isMedia = entry.type === "file" && isMediaFile(entry.name);

            return (
              <div
                key={entry.name}
                className={`item ${entry.type}`}
                data-name={entry.name}
                data-type={entry.type}
                onClick={() => {
                  if (entry.type === "folder") {
                    navigate(`/filebrowser/${newPath}`);
                  }  else {
                    navigate(`/viewer/${newPath}`);
                  }
                }}
              >
                {viewMode === "grid" ? (
                  <div>
                    <div className="icon">
                      {isMedia && (
                        <LazyLoadImage
                          src={`${url}/file/image/${newPath}`}
                          alt={entry.name}
                          className="media"
                          effect="blur"
                          crossOrigin="use-credentials"
                        />
                      )}
                    </div>
                    <div className="name">{entry.name}</div>
                  </div>
                ) : (
                  <>
                    <div className="left">
                      {entry.type === "folder" ? <Directory /> : <File />}
                      {entry.name}
                    </div>
                    <div className="right">
                      {entry.type === "file" && (
                        <p className="size">{formatSize(entry.size)}</p>
                      )}
                      <p className="modified">{formatDate(entry.modified)}</p>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
      {contextMenu.visible && (
        <ul
          className="filebrowser-context-menu"
          style={{
            top: contextMenu.y,
            left: contextMenu.x,
            position: "absolute",
          }}
        >
          <li className="context-menu-section-title">Neu</li>
          <li
            className="context-menu-item"
            onClick={() => handleContextMenuAction("Neue Datei")}
          >
            Neue Datei
          </li>
          <li
            className="context-menu-item"
            onClick={() => handleContextMenuAction("Neuer Ordner")}
          >
            Neuer Ordner
          </li>

          <li className="context-menu-section-title">Datei</li>
          <li
            className={`context-menu-item ${!isOnFile ? "disabled" : ""}`}
            onClick={() => isOnFile && handleContextMenuAction("Öffnen")}
          >
            Öffnen
          </li>
          <li
            className={`context-menu-item ${!isOnFile ? "disabled" : ""}`}
            onClick={() => isOnFile && handleContextMenuAction("Löschen")}
          >
            Löschen
          </li>
          <li
            className={`context-menu-item ${!isOnFile ? "disabled" : ""}`}
            onClick={() => isOnFile && handleContextMenuAction("Herunterladen")}
          >
            Herunterladen
          </li>
        </ul>
      )}
    </>
  );
}
