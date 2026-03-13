import React, { useMemo, useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  fetchPatientDetails,
  clearPatientDetails,
  clearRequestLog,
  fetchPatientsPage,
} from "../redux/actions";
import LoadingSpinner from "./LoadingSpinner";

const PatientDetails = () => {
  const dispatch = useDispatch();
  const [clickedId, setClickedId] = useState(null);

  const {
    patientsByPage,
    selectedPatient,
    detailsLoading,
    detailsError,
    requestLog,
  } = useSelector((state) => ({
    patientsByPage: state.patientsByPage,
    selectedPatient: state.selectedPatient,
    detailsLoading: state.detailsLoading,
    detailsError: state.detailsError,
    requestLog: state.requestLog,
  }));

  // Build sidebar list from all cached pages
  const allLoadedPatients = useMemo(() => {
    const all = [];
    Object.keys(patientsByPage)
      .map(Number)
      .sort((a, b) => a - b)
      .forEach((page) => {
        all.push(...patientsByPage[page]);
      });
    return all;
  }, [patientsByPage]);

  // Load page 1 if nothing cached yet
  useEffect(() => {
    if (allLoadedPatients.length === 0) {
      dispatch(fetchPatientsPage(1));
    }
  }, [dispatch, allLoadedPatients.length]);

  const handleSelectPatient = (patientId) => {
    setClickedId(patientId);
    dispatch(fetchPatientDetails(patientId));
  };

  const selectorPatients =
    allLoadedPatients.length > 0
      ? allLoadedPatients.slice(0, 10)
      : Array.from({ length: 10 }, (_, i) => ({
          id: i + 1,
          name: `Patient #${i + 1}`,
          image: null,
        }));

  return (
    <div className="patient-details-container">
      <div className="section-header">
        <h2>🔍 Patient Details</h2>
      </div>

      {/* <div className="optimization-note">
        <strong>🚀 Cancellation Demo:</strong> Click multiple patients{" "}
        <strong>rapidly</strong>. <code>takeLatest()</code> cancels previous
        in-flight requests. Only the <strong>last</strong> patient loads.
        Check the log below.
      </div> */}

      <div className="details-layout">
        <div className="patient-selector">
          <h3>Select a Patient</h3>
          <p className="selector-hint">
            Click quickly on different patients to trigger cancellation
          </p>
          <div className="selector-buttons">
            {selectorPatients.map((patient) => (
              <button
                key={patient.id}
                className={`btn btn-patient ${
                  clickedId === patient.id ? "btn-patient-active" : ""
                }`}
                onClick={() => handleSelectPatient(patient.id)}
              >
                {patient.image && (
                  <img
                    src={patient.image}
                    alt=""
                    className="selector-avatar"
                  />
                )}
                <span className="patient-id">#{patient.id}</span>
                <span className="patient-btn-name">{patient.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="details-panel">
          {detailsLoading && (
            <LoadingSpinner
              message={`Fetching Patient #${clickedId} from dummyjson.com... (3s delay)`}
            />
          )}

          {detailsError && (
            <div className="error-container">
              <h3>Error</h3>
              <p>{detailsError}</p>
              <button
                className="btn btn-primary"
                onClick={() =>
                  clickedId && handleSelectPatient(clickedId)
                }
              >
                Retry
              </button>
            </div>
          )}

          {selectedPatient && !detailsLoading && (
            <div className="patient-card">
              <div className="card-header">
                <div className="card-header-left">
                  {selectedPatient.image && (
                    <img
                      src={selectedPatient.image}
                      alt={selectedPatient.name}
                      className="detail-avatar"
                    />
                  )}
                  <div>
                    <h3>{selectedPatient.name}</h3>
                    <span className="card-subtitle">
                      {selectedPatient.gender} • {selectedPatient.age} yrs •
                      Blood: {selectedPatient.bloodGroup}
                    </span>
                  </div>
                </div>
                <span
                  className={`status-tag status-${selectedPatient.status
                    .toLowerCase()
                    .replace(/\s+/g, "-")}`}
                >
                  {selectedPatient.status}
                </span>
              </div>

              <div className="card-body">
                <div className="detail-grid">
                  <div className="detail-item">
                    <label>ID</label>
                    <span>#{selectedPatient.id}</span>
                  </div>
                  <div className="detail-item">
                    <label>Disease</label>
                    <span>{selectedPatient.disease}</span>
                  </div>
                  <div className="detail-item">
                    <label>Doctor</label>
                    <span>{selectedPatient.doctor}</span>
                  </div>
                  <div className="detail-item">
                    <label>Room</label>
                    <span>{selectedPatient.room}</span>
                  </div>
                  <div className="detail-item">
                    <label>Admitted</label>
                    <span>{selectedPatient.admittedDate}</span>
                  </div>
                  <div className="detail-item">
                    <label>Location</label>
                    <span>{selectedPatient.address}</span>
                  </div>
                </div>

                {selectedPatient.vitals && (
                  <div className="vitals-section">
                    <h4>📊 Vitals</h4>
                    <div className="vitals-grid">
                      <div className="vital-item">
                        <span className="vital-label">BP</span>
                        <span className="vital-value">
                          {selectedPatient.vitals.bp}
                        </span>
                      </div>
                      <div className="vital-item">
                        <span className="vital-label">Temp</span>
                        <span className="vital-value">
                          {selectedPatient.vitals.temp}
                        </span>
                      </div>
                      <div className="vital-item">
                        <span className="vital-label">Pulse</span>
                        <span className="vital-value">
                          {selectedPatient.vitals.pulse} bpm
                        </span>
                      </div>
                      <div className="vital-item">
                        <span className="vital-label">SpO2</span>
                        <span className="vital-value">
                          {selectedPatient.vitals.oxygen}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {selectedPatient.medicalHistory && (
                  <div className="history-section">
                    <h4>📁 Medical History</h4>
                    <ul>
                      {selectedPatient.medicalHistory.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {selectedPatient.medications && (
                  <div className="medications-section">
                    <h4>💊 Medications</h4>
                    <ul>
                      {selectedPatient.medications.map((med, idx) => (
                        <li key={idx}>{med}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {selectedPatient.notes && (
                  <div className="notes-section">
                    <h4>📝 Notes</h4>
                    <p>{selectedPatient.notes}</p>
                  </div>
                )}
              </div>

              <button
                className="btn btn-secondary"
                onClick={() => {
                  setClickedId(null);
                  dispatch(clearPatientDetails());
                }}
              >
                Clear Details
              </button>
            </div>
          )}

          {!selectedPatient && !detailsLoading && !detailsError && (
            <div className="empty-state">
              <div className="empty-state-icon">👈</div>
              <p>Select a patient to view details</p>
              <span className="empty-state-hint">
                Data from dummyjson.com/users/:id with 3-second delay
              </span>
            </div>
          )}
        </div>
      </div>

      
    </div>
  );
};

export default PatientDetails;