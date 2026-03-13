import React, { useEffect, useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchPatientsPage, clearPaginationLog } from "../redux/actions";
import LoadingSpinner from "./LoadingSpinner";

const PatientList = () => {
  const dispatch = useDispatch();

  const {
    patientsByPage,
    currentPage,
    pageSize,
    totalPatients,
    patientsLoading,
    prefetchingPage,
    patientsError,
    paginationLog,
  } = useSelector((state) => ({
    patientsByPage: state.patientsByPage,
    currentPage: state.currentPage,
    pageSize: state.pageSize,
    totalPatients: state.totalPatients,
    patientsLoading: state.patientsLoading,
    prefetchingPage: state.prefetchingPage,
    patientsError: state.patientsError,
    paginationLog: state.paginationLog,
  }));

  // Page 1 data illanna, fetch pannu
  useEffect(() => {
    if (!patientsByPage[1]) {
      dispatch(fetchPatientsPage(1));
    }
  }, [dispatch, patientsByPage]);

  // ── Derive current page patients from store ──
  const displayedPatients = patientsByPage[currentPage] || [];

  // ── Calculate total pages ──
  const totalPages = totalPatients > 0 ? Math.ceil(totalPatients / pageSize) : 0;

  // ── List of cached page numbers ──
  const cachedPages = useMemo(() => {
    return Object.keys(patientsByPage)
      .map(Number)
      .sort((a, b) => a - b);
  }, [patientsByPage]);

  // ── Check if next page is already prefetched ──
  const nextPageCached = patientsByPage[currentPage + 1] && patientsByPage[currentPage + 1].length > 0;

  // ── Navigation handlers ──
  const handlePrevPage = () => {
    if (currentPage > 1) {
      dispatch(fetchPatientsPage(currentPage - 1));
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      dispatch(fetchPatientsPage(currentPage + 1));
    }
  };

  const handleGoToPage = (page) => {
    dispatch(fetchPatientsPage(page));
  };

  // ── Render ──
  if (patientsLoading && displayedPatients.length === 0) {
    return (
      <LoadingSpinner
        message={`Fetching page ${currentPage} from dummyjson.com/users...`}
      />
    );
  }

  if (patientsError) {
    return (
      <div className="error-container">
        <h3>Error Loading Patients</h3>
        <p>{patientsError}</p>
        <button
          className="btn btn-primary"
          onClick={() => dispatch(fetchPatientsPage(currentPage))}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="patient-list-container">
      <div className="section-header">
        <h2>📋 Patient List</h2>
        <div className="store-info">
        
          <span className="info-badge">
            {pageSize} per page
          </span>
          <span className="info-badge">
            Total: {totalPatients} patients
          </span>
        </div>
      </div>

      {/* ── Cache Status Indicator ── */}
      <div className="cache-status">
        <div className="cache-row">
          <span className="cache-label">📦 Cached Pages:</span>
          <div className="cache-pages">
            {cachedPages.map((pageNum) => (
              <span
                key={pageNum}
                className={`cache-page-badge ${
                  pageNum === currentPage ? "current" : ""
                }`}
                onClick={() => handleGoToPage(pageNum)}
                title={`Go to page ${pageNum}`}
              >
                {pageNum}
              </span>
            ))}
          </div>
        </div>

        <div className="cache-row">
          <span className="cache-label">Current:</span>
          <span className="cache-info">
            Page {currentPage} of {totalPages}
          </span>

          {prefetchingPage && (
            <>
              <span className="cache-separator">|</span>
              <span className="prefetch-indicator">
                <span className="prefetch-spinner"></span>
                Prefetching page {prefetchingPage}...
              </span>
            </>
          )}

          {!prefetchingPage && nextPageCached && currentPage < totalPages && (
            <>
              <span className="cache-separator">|</span>
              <span className="prefetch-ready">
                ✓ Next page ready (cached)
              </span>
            </>
          )}
        </div>
      </div>

      {/* ── Patient Table ── */}
      <div className="table-wrapper">
        <table className="patient-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Photo</th>
              <th>Patient Name</th>
              <th>Age</th>
              <th>Gender</th>
              <th>Disease</th>
              <th>Doctor</th>
              <th>Room</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {displayedPatients.map((patient) => (
              <tr key={patient.id}>
                <td>#{patient.id}</td>
                <td>
                  {patient.image ? (
                    <img
                      src={patient.image}
                      alt={patient.name}
                      className="patient-avatar"
                    />
                  ) : (
                    <div className="patient-avatar-placeholder">
                      {patient.name.charAt(0)}
                    </div>
                  )}
                </td>
                <td className="patient-name">{patient.name}</td>
                <td>{patient.age}</td>
                <td>{patient.gender}</td>
                <td>{patient.disease}</td>
                <td>{patient.doctor}</td>
                <td>{patient.room}</td>
                <td>
                  <span
                    className={`status-tag status-${patient.status
                      .toLowerCase()
                      .replace(/\s+/g, "-")}`}
                  >
                    {patient.status}
                  </span>
                </td>
              </tr>
            ))}
            {displayedPatients.length === 0 && !patientsLoading && (
              <tr>
                <td colSpan="9" className="empty-table">
                  No patients on this page
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ── Pagination Controls ── */}
      <div className="pagination-controls">
        <button
          className="btn btn-pagination"
          onClick={handlePrevPage}
          disabled={currentPage <= 1}
        >
          ← Previous
        </button>

        <div className="page-numbers">
          {Array.from({ length: Math.min(totalPages, 10) }, (_, i) => {
            // Show pages around current page
            let pageNum;
            if (totalPages <= 10) {
              pageNum = i + 1;
            } else if (currentPage <= 5) {
              pageNum = i + 1;
            } else if (currentPage >= totalPages - 4) {
              pageNum = totalPages - 9 + i;
            } else {
              pageNum = currentPage - 4 + i;
            }

            if (pageNum < 1 || pageNum > totalPages) return null;

            const isCached = !!patientsByPage[pageNum];

            return (
              <button
                key={pageNum}
                className={`btn btn-page-num ${
                  pageNum === currentPage ? "active" : ""
                } ${isCached ? "cached" : ""}`}
                onClick={() => handleGoToPage(pageNum)}
              >
                {pageNum}
                {isCached && pageNum !== currentPage && (
                  <span className="cached-dot">●</span>
                )}
              </button>
            );
          })}
        </div>

        <button
          className="btn btn-pagination"
          onClick={handleNextPage}
          disabled={currentPage >= totalPages}
        >
          Next →
          {nextPageCached && currentPage < totalPages && (
            <span></span>
          )}
        </button>
      </div>

    </div>
  );
};

export default PatientList;