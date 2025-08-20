import ReactDOM from "react-dom";
import "./PopUp.css";

const PopUp = ({ isVisible, children }) => {
  if (!isVisible) return null;

  return ReactDOM.createPortal(
    <div className="popup-overlay">
      <div className="popup-content">{children}</div>
    </div>,
    document.getElementById("popup-root")
  );
};

export default PopUp;