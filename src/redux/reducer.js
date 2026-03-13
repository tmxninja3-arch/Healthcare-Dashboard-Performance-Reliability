import {
  // Feature 1
  FETCH_PATIENTS_PAGE_SUCCESS,
  FETCH_PATIENTS_PAGE_FAILURE,
  SET_CURRENT_PAGE,
  SET_PATIENTS_LOADING,
  PREFETCH_NEXT_PAGE,
  PREFETCH_NEXT_PAGE_SUCCESS,
  ADD_PAGINATION_LOG,
  CLEAR_PAGINATION_LOG,

  // Feature 2
  SUBMIT_PATIENT_FORM,
  SUBMIT_PATIENT_FORM_SUCCESS,
  SUBMIT_PATIENT_FORM_FAILURE,
  QUEUE_PATIENT_FORM,
  REMOVE_FROM_QUEUE,
  CLEAR_FORM_STATUS,

  // Feature 3
  FETCH_PATIENT_DETAILS,
  FETCH_PATIENT_DETAILS_SUCCESS,
  FETCH_PATIENT_DETAILS_FAILURE,
  CLEAR_PATIENT_DETAILS,
  ADD_REQUEST_LOG,
  CLEAR_REQUEST_LOG,

  // Network
  SET_NETWORK_STATUS,
} from "./actions";

// ============================================================
// INITIAL STATE
// ============================================================
const initialState = {
  // ── Feature 1: Paginated Patient List with Prefetch ──
  // Key data structure: page number → array of patients
  patientsByPage: {},
  // Example after loading:
  // patientsByPage: {
  //   1: [patient1, patient2, patient3, patient4, patient5],
  //   2: [patient6, patient7, patient8, patient9, patient10],
  // }
  currentPage: 1,
  pageSize: 5,
  totalPatients: 0,
  patientsLoading: false,
  prefetchingPage: null,
  patientsError: null,
  paginationLog: [],

  // ── Feature 2: Offline Queue ──
  offlineQueue: [],
  registeredPatients: [],
  formSubmitting: false,
  formSuccess: false,
  formError: null,
  formMessage: "",

  // ── Feature 3: Patient Details (Cancellation) ──
  selectedPatient: null,
  detailsLoading: false,
  detailsError: null,
  requestLog: [],

  // ── Network ──
  isOnline: navigator.onLine,
};

// ============================================================
// REDUCER
// ============================================================
const rootReducer = (state = initialState, action) => {
  switch (action.type) {
    // ────────────────────────────────────────────
    // Feature 1: Pagination with Background Prefetch
    // ────────────────────────────────────────────

    case SET_PATIENTS_LOADING:
      return {
        ...state,
        patientsLoading: action.payload,
        patientsError: null,
      };

    case FETCH_PATIENTS_PAGE_SUCCESS:
      // Store fetched page data into patientsByPage map
      return {
        ...state,
        patientsByPage: {
          ...state.patientsByPage,
          [action.payload.page]: action.payload.patients,
        },
        totalPatients: action.payload.total,
        patientsLoading: false,
      };

    case FETCH_PATIENTS_PAGE_FAILURE:
      return {
        ...state,
        patientsLoading: false,
        patientsError: action.payload,
      };

    case SET_CURRENT_PAGE:
      // Just updates the page pointer — no loading, no API call
      return {
        ...state,
        currentPage: action.payload,
        patientsLoading: false,
      };

    case PREFETCH_NEXT_PAGE:
      // Marks which page is currently being prefetched
      return {
        ...state,
        prefetchingPage: action.payload,
      };

    case PREFETCH_NEXT_PAGE_SUCCESS:
      // Store prefetched data silently — does NOT change currentPage
      return {
        ...state,
        patientsByPage: {
          ...state.patientsByPage,
          [action.payload.page]: action.payload.patients,
        },
        totalPatients: action.payload.total,
        prefetchingPage: null,
      };

    case ADD_PAGINATION_LOG:
      return {
        ...state,
        paginationLog: [...state.paginationLog, action.payload],
      };

    case CLEAR_PAGINATION_LOG:
      return {
        ...state,
        paginationLog: [],
      };

    // ────────────────────────────────────────────
    // Feature 2: Offline Queue
    // ────────────────────────────────────────────

    case SUBMIT_PATIENT_FORM:
      return {
        ...state,
        formSubmitting: true,
        formSuccess: false,
        formError: null,
        formMessage: "",
      };

    case SUBMIT_PATIENT_FORM_SUCCESS:
      return {
        ...state,
        formSubmitting: false,
        formSuccess: true,
        formMessage: `Patient "${action.payload.name}" registered successfully!`,
        registeredPatients: [...state.registeredPatients, action.payload],
      };

    case SUBMIT_PATIENT_FORM_FAILURE:
      return {
        ...state,
        formSubmitting: false,
        formError: action.payload,
        formMessage: "",
      };

    case QUEUE_PATIENT_FORM:
      return {
        ...state,
        offlineQueue: [
          ...state.offlineQueue,
          {
            ...action.payload,
            queuedAt: new Date().toLocaleTimeString(),
          },
        ],
        formSubmitting: false,
        formSuccess: false,
        formMessage: `No network — "${action.payload.name}" added to offline queue.`,
      };

    case REMOVE_FROM_QUEUE:
      return {
        ...state,
        offlineQueue: state.offlineQueue.filter(
          (_, index) => index !== action.payload
        ),
      };

    case CLEAR_FORM_STATUS:
      return {
        ...state,
        formSuccess: false,
        formError: null,
        formMessage: "",
      };

    // ────────────────────────────────────────────
    // Feature 3: Patient Details (Cancellation)
    // ────────────────────────────────────────────

    case FETCH_PATIENT_DETAILS:
      return {
        ...state,
        detailsLoading: true,
        detailsError: null,
        selectedPatient: null,
      };

    case FETCH_PATIENT_DETAILS_SUCCESS:
      return {
        ...state,
        detailsLoading: false,
        selectedPatient: action.payload,
      };

    case FETCH_PATIENT_DETAILS_FAILURE:
      return {
        ...state,
        detailsLoading: false,
        detailsError: action.payload,
      };

    case CLEAR_PATIENT_DETAILS:
      return {
        ...state,
        selectedPatient: null,
        detailsLoading: false,
        detailsError: null,
      };

    case ADD_REQUEST_LOG:
      return {
        ...state,
        requestLog: [...state.requestLog, action.payload],
      };

    case CLEAR_REQUEST_LOG:
      return {
        ...state,
        requestLog: [],
      };

    // ────────────────────────────────────────────
    // Network
    // ────────────────────────────────────────────

    case SET_NETWORK_STATUS:
      return {
        ...state,
        isOnline: action.payload,
      };

    default:
      return state;
  }
};

export default rootReducer;