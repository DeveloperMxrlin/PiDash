import React from "react";
import { useNavigate } from "react-router-dom";

import "./Breadcrumbs.css";

export default function Breadcrumbs({ pathParam, root }) {
  const navigate = useNavigate();
  const pathParts = pathParam ? pathParam.split("/") : [];

  if (!pathParts.length) {
    return (
      <nav className="breadcrumb" style={{ fontSize: "16px" }}>
        <span
          className="breadcrumb-item"
          onClick={() => navigate("/home")}
          style={{textDecoration: "none", color: "#333"}}
        >
          home
        </span>
        <span className="breadcrumb-separator" style={{margin: "0 1.5rem"}}>/</span>
        <span
          className="breadcrumb-last-item"
          style={{ textDecoration: "underline", color: "#333" }}
        >
          {root}
        </span>
      </nav>
    );
  }

  return (
      <nav className="breadcrumb">
        <span
          className="breadcrumb-item"
          onClick={() => navigate("/home")}
        >
          home
        </span>
        <span className="breadcrumb-separator">/</span>

        <span
          className="breadcrumb-item"
          onClick={() => navigate(`/filebrowser`)}
        >
          {root}
        </span>

        {pathParts.map((part, idx) => {
          const subPath = pathParts.slice(0, idx + 1).join("/");
          const isLast = idx === pathParts.length - 1;

          return (
            <React.Fragment key={subPath}>
              <span className="breadcrumb-separator">/</span>
              {isLast ? (
                <span className="breadcrumb-last-item">{part}</span>
              ) : (
                <span
                  className="breadcrumb-item"
                  onClick={() => navigate(`/filebrowser/${subPath}`)}
                >
                  {part}
                </span>
              )}
            </React.Fragment>
          );
        })}
      </nav>
  );
}
