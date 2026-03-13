import {
  call,
  put,
  takeLatest,
  takeEvery,
  select,
  delay,
  take,
  fork,
  spawn,
  cancelled,
  race,
  all,
} from "redux-saga/effects";
import { eventChannel } from "redux-saga";

import {
  FETCH_PATIENTS_PAGE,
  FETCH_PATIENTS_PAGE_SUCCESS,
  FETCH_PATIENTS_PAGE_FAILURE,
  SET_CURRENT_PAGE,
  SET_PATIENTS_LOADING,
  PREFETCH_NEXT_PAGE,
  PREFETCH_NEXT_PAGE_SUCCESS,
  ADD_PAGINATION_LOG,

  SUBMIT_PATIENT_FORM,
  SUBMIT_PATIENT_FORM_SUCCESS,
  QUEUE_PATIENT_FORM,
  PROCESS_OFFLINE_QUEUE,
  REMOVE_FROM_QUEUE,

  FETCH_PATIENT_DETAILS,
  FETCH_PATIENT_DETAILS_SUCCESS,
  FETCH_PATIENT_DETAILS_FAILURE,
  ADD_REQUEST_LOG,

  SET_NETWORK_STATUS,
} from "./actions";

import {
  fetchPatientsPageAPI,
  submitPatientAPI,
  fetchPatientDetailsAPI,
} from "../api/api";

// ============================================================
// FEATURE 1 — PAGINATED FETCH + BACKGROUND PREFETCH
// ============================================================

// KEY SAGA EFFECTS:
//   • select()  → read patientsByPage from store to check cache
//   • call()    → make API request
//   • spawn()   → launch detached background prefetch (survives parent cancellation)
//   • delay()   → small pause before prefetch to prioritize main render
//

function* navigateToPageSaga(action) {
  const page = action.payload;
  const pageSize = yield select((state) => state.pageSize);
  const existingPageData = yield select(
    (state) => state.patientsByPage[page]
  );
  const skip = (page - 1) * pageSize;

  if (existingPageData && existingPageData.length > 0) {
    // ──── CACHE HIT: Data already in Redux store ────
    // No API call needed — set current page immediately
    yield put({ type: SET_CURRENT_PAGE, payload: page });

    yield put({
      type: ADD_PAGINATION_LOG,
      payload: {
        type: "cache-hit",
        page,
        message: `⚡ Page ${page}: Served INSTANTLY from Redux cache (0 API calls)`,
        time: new Date().toLocaleTimeString(),
      },
    });

    console.log(
      `[Saga] Page ${page}: Cache hit — displayed instantly, no API call`
    );
  } else {
    // ──── CACHE MISS: Must fetch from DummyJSON API ────
    yield put({ type: SET_PATIENTS_LOADING, payload: true });

    yield put({
      type: ADD_PAGINATION_LOG,
      payload: {
        type: "api-fetch-start",
        page,
        message: `→ Page ${page}: Fetching from API (GET /users?limit=${pageSize}&skip=${skip})`,
        time: new Date().toLocaleTimeString(),
      },
    });

    try {
      const response = yield call(fetchPatientsPageAPI, pageSize, skip);
      // API call pannudhu response varum varai Wait pannum .

      yield put({
        type: FETCH_PATIENTS_PAGE_SUCCESS,
        payload: {
          page,
          patients: response.data,
          total: response.total,
        },
      });

      yield put({ type: SET_CURRENT_PAGE, payload: page });

      yield put({
        type: ADD_PAGINATION_LOG,
        payload: {
          type: "api-fetch-done",
          page,
          message: `✓ Page ${page}: ${response.data.length} patients loaded from API (total available: ${response.total})`,
          time: new Date().toLocaleTimeString(),
        },
      });

      console.log(
        `[Saga] Page ${page}: Fetched ${response.data.length} patients from API`
      );
    } catch (error) {
      yield put({
        type: FETCH_PATIENTS_PAGE_FAILURE,
        payload: error.message || "Failed to fetch patients",
      });

      yield put({
        type: ADD_PAGINATION_LOG,
        payload: {
          type: "error",
          page,
          message: `✗ Page ${page}: API error — ${error.message}`,
          time: new Date().toLocaleTimeString(),
        },
      });

      console.error(`[Saga] Page ${page}: Fetch failed:`, error.message);
      return; // Don't prefetch if current page failed
    }
  }

  // ──── BACKGROUND PREFETCH: Fetch next page silently ────
  // Using spawn() creates a DETACHED task that:
  //   • Runs independently of this saga
  //   • Won't be cancelled if takeLatest cancels this saga
  //   • Stores data in Redux without affecting UI

  yield spawn(prefetchPageWorker, page + 1);
}

// ---- Background Prefetch Worker ----
// This runs as a DETACHED saga (via spawn)
// It fetches the next page's data and stores it in Redux silently

function* prefetchPageWorker(page) {
  const pageSize = yield select((state) => state.pageSize);
  const total = yield select((state) => state.totalPatients);
  const skip = (page - 1) * pageSize;

  // Guard 1:  Last page-ku appuram prefetch pannatha


  if (total > 0 && skip >= total) {
    console.log(
      `[Saga] Prefetch page ${page}: Skipped — beyond total (${total})`
    );
    return;
  }

  // Guard 2: Don't prefetch if page data already exists

  const existingData = yield select((state) => state.patientsByPage[page]);
  if (existingData && existingData.length > 0) {
    console.log(
      `[Saga] Prefetch page ${page}: Skipped — already cached`
    );
    return;
  }

  try {
    // Mark this page as being prefetched (for UI indicator)
    yield put({ type: PREFETCH_NEXT_PAGE, payload: page });

    yield put({
      type: ADD_PAGINATION_LOG,
      payload: {
        type: "prefetch-start",
        page,
        message: `⟳ Page ${page}: Background prefetch started (GET /users?limit=${pageSize}&skip=${skip})`,
        time: new Date().toLocaleTimeString(),
      },
    });

    // Small delay so main UI render completes first
    yield delay(300);

    // Fetch next page from API
    const response = yield call(fetchPatientsPageAPI, pageSize, skip);

    // Store prefetched data — does NOT change currentPage
    yield put({
      type: PREFETCH_NEXT_PAGE_SUCCESS,
      payload: {
        page,
        patients: response.data,
        total: response.total,
      },
    });

    yield put({
      type: ADD_PAGINATION_LOG,
      payload: {
        type: "prefetch-done",
        page,
        message: `✓ Page ${page}: Prefetch complete — ${response.data.length} patients cached in Redux`,
        time: new Date().toLocaleTimeString(),
      },
    });

    console.log(
      `[Saga] Prefetch page ${page}: ${response.data.length} patients cached silently`
    );
  } catch (error) {
    // Prefetch failures are non-critical — fail silently
    // If user navigates to this page later, it will fetch normally
    console.log(
      `[Saga] Prefetch page ${page}: Failed silently — ${error.message}`
    );

    yield put({
      type: ADD_PAGINATION_LOG,
      payload: {
        type: "prefetch-fail",
        page,
        message: `⚠ Page ${page}: Prefetch failed (will fetch on demand) — ${error.message}`,
        time: new Date().toLocaleTimeString(),
      },
    });

    // Clear prefetching indicator
    yield put({ type: PREFETCH_NEXT_PAGE, payload: null });
  }
}

// ============================================================
// FEATURE 2 — OFFLINE FORM SUBMISSION QUEUE
// ============================================================

function* submitPatientFormSaga(action) {
  const isOnline = yield select((state) => state.isOnline);

  if (!isOnline) {
    console.log("[Saga] Offline — queuing patient:", action.payload.name);
    yield put({ type: QUEUE_PATIENT_FORM, payload: action.payload });
    return;
  }

  try {
    const response = yield call(submitPatientAPI, action.payload);
    yield put({ type: SUBMIT_PATIENT_FORM_SUCCESS, payload: response.data });
    console.log(
      "[Saga] Patient submitted to DummyJSON:",
      response.data.name
    );
  } catch (error) {
    console.error("[Saga] Submit failed:", error.message);
    yield put({ type: QUEUE_PATIENT_FORM, payload: action.payload });
  }
}

function* processOfflineQueueSaga() {
  const queue = yield select((state) => state.offlineQueue);

  if (queue.length === 0) {
    console.log("[Saga] No items in offline queue");
    return;
  }

  console.log(
    `[Saga] Processing ${queue.length} queued submissions...`
  );

  for (let i = 0; i < queue.length; i++) {
    const stillOnline = navigator.onLine;
    if (!stillOnline) {
      console.log("[Saga] Network lost — pausing queue processing");
      break;
    }

    try {
      const { queuedAt, ...patientData } = queue[i];
      const response = yield call(submitPatientAPI, patientData);
      yield put({ type: SUBMIT_PATIENT_FORM_SUCCESS, payload: response.data });
      yield put({ type: REMOVE_FROM_QUEUE, payload: 0 });
      console.log(
        `[Saga] Queue item ${i + 1}/${queue.length} submitted:`,
        response.data.name
      );
      yield delay(800);
    } catch (error) {
      console.error(`[Saga] Queue item ${i + 1} failed:`, error.message);
      break;
    }
  }
}

// ---- Network Status Event Channel ----
function createNetworkChannel() {
  return eventChannel((emitter) => {
    const handleOnline = () => emitter(true);
    const handleOffline = () => emitter(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  });
}

function* watchNetworkStatusSaga() {
  const channel = yield call(createNetworkChannel);
  while (true) {
    const isOnline = yield take(channel);
    yield put({ type: SET_NETWORK_STATUS, payload: isOnline });
    if (isOnline)
      // Internet vandhudichu Queue process pannu

      {
      console.log(
        "[Saga] Network restored — processing queue in 1.5s..."
      );
      yield delay(1500);
      yield put({ type: PROCESS_OFFLINE_QUEUE });
    }
  }
}

// ============================================================
// FEATURE 3 — API REQUEST CANCELLATION
// ============================================================

function* fetchPatientDetailsSaga(action) {
  const patientId = action.payload;
  const timestamp = new Date().toLocaleTimeString();

  yield put({
    type: ADD_REQUEST_LOG,
    payload: {
      type: "start",
      patientId,
      message: `→ Fetching Patient #${patientId} from dummyjson.com/users/${patientId}`,
      time: timestamp,
    },
  });

  try {
    const { response, timeout } = yield race({
      response: call(fetchPatientDetailsAPI, patientId),
      timeout: delay(15000),
    });

    if (response) {
      yield put({
        type: FETCH_PATIENT_DETAILS_SUCCESS,
        payload: response.data,
      });
      yield put({
        type: ADD_REQUEST_LOG,
        payload: {
          type: "success",
          patientId,
          message: `✓ Patient #${patientId} (${response.data.name}) loaded successfully`,
          time: new Date().toLocaleTimeString(),
        },
      });
    } else {
      yield put({
        type: FETCH_PATIENT_DETAILS_FAILURE,
        payload: "Request timed out",
      });
      yield put({
        type: ADD_REQUEST_LOG,
        payload: {
          type: "timeout",
          patientId,
          message: `⏱ Patient #${patientId} request timed out`,
          time: new Date().toLocaleTimeString(),
        },
      });
    }
  } catch (error) {
    yield put({
      type: FETCH_PATIENT_DETAILS_FAILURE,
      payload: error.message,
    });
    yield put({
      type: ADD_REQUEST_LOG,
      payload: {
        type: "error",
        patientId,
        message: `✗ Patient #${patientId} error: ${error.message}`,
        time: new Date().toLocaleTimeString(),
      },
    });
  } finally {
    if (yield cancelled()) {
      console.log(`[Saga] ⊘ Request CANCELLED for Patient #${patientId}`);
      yield put({
        type: ADD_REQUEST_LOG,
        payload: {
          type: "cancelled",
          patientId,
          message: `⊘ Patient #${patientId} request CANCELLED (doctor switched patients)`,
          time: new Date().toLocaleTimeString(),
        },
      });
    }
  }
}

// ============================================================
// ROOT SAGA
// ============================================================
export default function* rootSaga() {
  console.log("[Saga] Root saga started — watching for actions...");

  yield all([
    // Latest page click panrathu mattum process aagum. Old ones cancel.
    
    takeLatest(FETCH_PATIENTS_PAGE, navigateToPageSaga),

    takeEvery(SUBMIT_PATIENT_FORM, submitPatientFormSaga),
    
    takeEvery(PROCESS_OFFLINE_QUEUE, processOfflineQueueSaga),

  //  Latest patient click mattum load aagum. Old ones cancel.
    takeLatest(FETCH_PATIENT_DETAILS, fetchPatientDetailsSaga),

    // Background network monitor
    fork(watchNetworkStatusSaga),
  ]);
}