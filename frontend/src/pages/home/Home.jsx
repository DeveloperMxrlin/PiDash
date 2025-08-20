import { useEffect, useState } from "react";
import { useRequireAuth } from "../../api/auth";
import { Link } from "react-router-dom";
import Logout from "../../components/logout/LogoutButton";
import PiStatus from "../../components/pistatus/PiStatus";
import TokenCountdown from "../../components/TokenCountdown";
import Settings from "../../components/icon/Settings";
import MinFileBrowser from "../../components/min-filebrowser/MinFileBrowser";
import LoadingOverlay from "../../components/loading/LoadingOverlay";

import "./Home.css";

export default function Home() {

  const [piLoaded, setPiLoaded] = useState(false);
  const [browserLoaded, setBrowserLoaded] = useState(false);

  const { isLoading, data, error } = useRequireAuth();
  const isAdmin = data?.role === "admin";

  const allLoaded = !isLoading && piLoaded && browserLoaded;

  return (
    <>
    <LoadingOverlay isLoading={!allLoaded}/>
    <div className="home">
      <div className="hero">
        <div className="left">
          <h2>Willkommen,</h2>
          <h1>{data?.username}</h1>
        </div>
        <div className="right">
          <TokenCountdown expiration={data?.exp} />
          <Logout />

          {isAdmin && <div className="settings-wrapper">
            <Link to="/admin">
              <Settings />
            </Link>
          </div>}
        </div>
      </div>
      <hr />
      <div className="pi-status">
        <PiStatus onLoaded={() => setPiLoaded(true)} />
      </div>
      <hr />
      <div className="file-browser">
        <MinFileBrowser onLoaded={() => setBrowserLoaded(true)} />
      </div>
    </div>
    </>
  );
}
