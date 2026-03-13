import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  submitPatientForm,
  clearFormStatus,
  setNetworkStatus,
} from "../redux/actions";

const PatientForm = () => {
  const dispatch = useDispatch();

  const {
    offlineQueue,
    registeredPatients,
    formSubmitting,
    formSuccess,
    formError,
    formMessage,
    isOnline,
  } = useSelector((state) => ({
    offlineQueue: state.offlineQueue,
    registeredPatients: state.registeredPatients,
    formSubmitting: state.formSubmitting,
    formSuccess: state.formSuccess,
    formError: state.formError,
    formMessage: state.formMessage,
    isOnline: state.isOnline,
  }));

  const [formData, setFormData] = useState({
    name: "",
    age: "",
    disease: "",
    doctor: "",
  });

  useEffect(() => {
    if (formMessage) {
      const timer = setTimeout(() => dispatch(clearFormStatus()), 5000);
      return () => clearTimeout(timer);
    }
  }, [formMessage, dispatch]);

   const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (
      !formData.name ||
      !formData.age ||
      !formData.disease ||
      !formData.doctor
    ) {
      alert("Please fill in all fields");
      return;
    }
    dispatch(
      submitPatientForm({ ...formData, age: parseInt(formData.age, 10) })
    );
    setFormData({ name: "", age: "", disease: "", doctor: "" });
  };

  return (
    <div className="patient-form-container">
      <div className="section-header">
        <h2>🏥 Patient Registration</h2>
      
      </div>



      {formMessage && (
        <div
          className={`form-message ${
            formSuccess
              ? "success"
              : formMessage.includes("queue")
              ? "queued"
              : "info"
          }`}
        >
          {formMessage}
        </div>
      )}

      {formError && (
        <div className="form-message error">Error: {formError}</div>
      )}

      <form onSubmit={handleSubmit} className="registration-form">
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="name">Patient Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="e.g. John Doe"
              disabled={formSubmitting}
            />
          </div>
          <div className="form-group">
            <label htmlFor="age">Age</label>
            <input
              type="number"
              id="age"
              name="age"
              value={formData.age}
              onChange={handleInputChange}
              placeholder="e.g. 45"
              min="0"
              max="150"
              disabled={formSubmitting}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="disease">Disease / Condition</label>
            <input
              type="text"
              id="disease"
              name="disease"
              value={formData.disease}
              onChange={handleInputChange}
              placeholder="e.g. Type 2 Diabetes"
              disabled={formSubmitting}
            />
          </div>
          <div className="form-group">
            <label htmlFor="doctor">Doctor Assigned</label>
            <select
              id="doctor"
              name="doctor"
              value={formData.doctor}
              onChange={handleInputChange}
              disabled={formSubmitting}
            >
              <option value="">Select Doctor</option>
              <option value="Dr. Sarah Williams">Dr. Sarah Williams</option>
              <option value="Dr. Raj Patel">Dr. Raj Patel</option>
              <option value="Dr. James Lee">Dr. James Lee</option>
              <option value="Dr. Lisa Anderson">Dr. Lisa Anderson</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-submit"
          disabled={formSubmitting}
        >
          {formSubmitting ? (
            <>
              <span className="btn-spinner"></span> Submitting...
            </>
          ) : (
            "Register Patient"
          )}
        </button>
      </form>

      {offlineQueue.length > 0 && (
        <div className="offline-queue">
          <h3>📤 Offline Queue ({offlineQueue.length} pending)</h3>
          <p className="queue-description">
            Auto-submitted to <code>dummyjson.com/users/add</code> when
            connection restores.
          </p>
          <div className="queue-list">
            {offlineQueue.map((item, index) => (
              <div key={index} className="queue-item">
                <div className="queue-item-info">
                  <strong>{item.name}</strong>
                  <span>
                    Age: {item.age} | {item.disease} | {item.doctor}
                  </span>
                  <span className="queued-time">
                    Queued at: {item.queuedAt}
                  </span>
                </div>
                <span className="queue-status-icon">⏳</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {registeredPatients.length > 0 && (
        <div className="registered-list">
          <h3>✅ Recently Registered ({registeredPatients.length})</h3>
          <div className="queue-list">
            {registeredPatients.map((patient, index) => (
              <div key={index} className="queue-item registered">
                <div className="queue-item-info">
                  <strong>{patient.name}</strong>
                  <span>
                    Age: {patient.age} | {patient.disease} | {patient.doctor}
                  </span>
                  <span className="queued-time">
                    ID: #{patient.id}
                  </span>
                </div>
                <span className="queue-status-icon">✓</span>
              </div>
            ))}
          </div>
        </div>
      )}

     
    </div>
  );
};

export default PatientForm;