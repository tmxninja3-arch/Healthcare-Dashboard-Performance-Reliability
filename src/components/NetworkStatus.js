import React from "react";
import { useSelector } from "react-redux";

const NetworkStatus = () => {
  const isOnline = useSelector((state) => state.isOnline);
  const queueCount = useSelector((state) => state.offlineQueue.length);

  return (
    <div className={`network-status ${isOnline ? "online" : "offline"}`}>
      <span className="status-dot"></span>
      <span className="status-text">{isOnline ? "Online" : "Offline"}</span>
      {queueCount > 0 && (
        <span className="queue-badge">{queueCount} queued</span>
      )}
    </div>
  );
};

export default NetworkStatus;