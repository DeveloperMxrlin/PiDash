import { useEffect, useState } from "react";
import Loading from "./Loading"; // Dein bestehender Loading-Komponent

export default function LoadingOverlay({ isLoading }) {
  const [isVisible, setIsVisible] = useState(true);
  const [animateOut, setAnimateOut] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      setAnimateOut(true);
    } else {
      setIsVisible(true);
      setAnimateOut(false);
    }
  }, [isLoading]);

  function handleTransitionEnd() {
    if (animateOut) {
      setIsVisible(false);
    }
  }

  if (!isVisible) return null;

  return (
    <Loading
      className={animateOut ? "loading-exit" : ""}
      onTransitionEnd={handleTransitionEnd}
    />
  );
}
