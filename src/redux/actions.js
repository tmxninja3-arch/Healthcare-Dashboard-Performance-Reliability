// ============================================================
// FEATURE 1: Paginated Patient List with Background Prefetch
// ============================================================
export const FETCH_PATIENTS_PAGE = "FETCH_PATIENTS_PAGE";
export const FETCH_PATIENTS_PAGE_SUCCESS = "FETCH_PATIENTS_PAGE_SUCCESS";
export const FETCH_PATIENTS_PAGE_FAILURE = "FETCH_PATIENTS_PAGE_FAILURE";
export const SET_CURRENT_PAGE = "SET_CURRENT_PAGE";
export const SET_PATIENTS_LOADING = "SET_PATIENTS_LOADING";
export const PREFETCH_NEXT_PAGE = "PREFETCH_NEXT_PAGE";
export const PREFETCH_NEXT_PAGE_SUCCESS = "PREFETCH_NEXT_PAGE_SUCCESS";
export const ADD_PAGINATION_LOG = "ADD_PAGINATION_LOG";
export const CLEAR_PAGINATION_LOG = "CLEAR_PAGINATION_LOG";

// ============================================================
// FEATURE 2: Patient Form with Offline Queue
// ============================================================
export const SUBMIT_PATIENT_FORM = "SUBMIT_PATIENT_FORM";
export const SUBMIT_PATIENT_FORM_SUCCESS = "SUBMIT_PATIENT_FORM_SUCCESS";
export const SUBMIT_PATIENT_FORM_FAILURE = "SUBMIT_PATIENT_FORM_FAILURE";
export const QUEUE_PATIENT_FORM = "QUEUE_PATIENT_FORM";
export const PROCESS_OFFLINE_QUEUE = "PROCESS_OFFLINE_QUEUE";
export const REMOVE_FROM_QUEUE = "REMOVE_FROM_QUEUE";
export const CLEAR_FORM_STATUS = "CLEAR_FORM_STATUS";

// ============================================================
// FEATURE 3: Patient Details with Cancellation
// ============================================================
export const FETCH_PATIENT_DETAILS = "FETCH_PATIENT_DETAILS";
export const FETCH_PATIENT_DETAILS_SUCCESS = "FETCH_PATIENT_DETAILS_SUCCESS";
export const FETCH_PATIENT_DETAILS_FAILURE = "FETCH_PATIENT_DETAILS_FAILURE";
export const CLEAR_PATIENT_DETAILS = "CLEAR_PATIENT_DETAILS";
export const ADD_REQUEST_LOG = "ADD_REQUEST_LOG";
export const CLEAR_REQUEST_LOG = "CLEAR_REQUEST_LOG";

// ============================================================
// NETWORK
// ============================================================
export const SET_NETWORK_STATUS = "SET_NETWORK_STATUS";

// ============================================================
// ACTION CREATORS
// ============================================================

// ---- Feature 1: Pagination with Prefetch ----
export const fetchPatientsPage = (page) => ({
  type: FETCH_PATIENTS_PAGE,
  payload: page,
});

export const clearPaginationLog = () => ({
  type: CLEAR_PAGINATION_LOG,
});

// ---- Feature 2: Offline Queue ----
export const submitPatientForm = (patientData) => ({
  type: SUBMIT_PATIENT_FORM,
  payload: patientData,
});

export const processOfflineQueue = () => ({
  type: PROCESS_OFFLINE_QUEUE,
});

export const clearFormStatus = () => ({
  type: CLEAR_FORM_STATUS,
});

// ---- Feature 3: Cancellation ----
export const fetchPatientDetails = (patientId) => ({
  type: FETCH_PATIENT_DETAILS,
  payload: patientId,
});

export const clearPatientDetails = () => ({
  type: CLEAR_PATIENT_DETAILS,
});

export const clearRequestLog = () => ({
  type: CLEAR_REQUEST_LOG,
});

// ---- Network ----
export const setNetworkStatus = (isOnline) => ({
  type: SET_NETWORK_STATUS,
  payload: isOnline,
});