import { useEffect, useState } from "react";

// Umwandlung in „mm:ss“
function formatTime(seconds) {
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;
  return `${min}:${sec.toString().padStart(2, "0")}`;
}

export default function TokenCountdown({ expiration }) {
  const [remaining, setRemaining] = useState(null);

  useEffect(() => {
    if (!expiration) return;

    const updateRemaining = () => {
      const secondsLeft = Math.floor(expiration - Date.now() / 1000);
      setRemaining(secondsLeft >= 0 ? secondsLeft : 0);
    };

    updateRemaining();
    const interval = setInterval(updateRemaining, 1000);

    return () => clearInterval(interval);
  }, [expiration]);

  if (remaining === null) return null;

  return (
    <div style={{ fontFamily: "monospace", color: remaining < 60 ? "red" : "#333" }}>
      <strong>{formatTime(remaining)}</strong>
    </div>
  );
}
