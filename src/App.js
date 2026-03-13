import React, { useState } from "react";
import PatientList from "./components/PatientList";
import PatientForm from "./components/PatientForm";
import PatientDetails from "./components/PatientDetails";
import NetworkStatus from "./components/NetworkStatus";
import "./App.css";

const TABS = [
  {
    id: "list",
    label: "📋 Patient List",
    subtitle: "Prefetch Pagination",
  },
  {
    id: "form",
    label: "🏥 Register Patient",
    subtitle: "Offline Queue",
  },
  {
    id: "details",
    label: "🔍 Patient Details",
    subtitle: "Cancellation",
  },
];

function App() {
  const [activeTab, setActiveTab] = useState("list");

  const renderTabContent = () => {
    switch (activeTab) {
      case "list":
        return <PatientList />;
      case "form":
        return <PatientForm />;
      case "details":
        return <PatientDetails />;
      default:
        return <PatientList />;
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div className="header-title">
            <h1>🩺 Healthcare Doctor Dashboard</h1>
            <p>
              React + Redux + Redux-Saga | Prefetch Pagination | DummyJSON API
            </p>
          </div>
          <NetworkStatus />
        </div>
      </header>

      <nav className="tab-navigation">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            className={`tab-button ${
              activeTab === tab.id ? "active" : ""
            }`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="tab-label">{tab.label}</span>
            <span className="tab-subtitle">{tab.subtitle}</span>
          </button>
        ))}
      </nav>

      <main className="app-content">{renderTabContent()}</main>

     
    </div>
  );
}

export default App;