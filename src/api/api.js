import axios from "axios";

const BASE_URL = "https://dummyjson.com";

// ============================================================
// Helper: Map DummyJSON User → Patient Format
// ============================================================
const diseases = [
  "Type 2 Diabetes", "Acute Bronchitis", "Hypertension",
  "Severe Migraine", "Coronary Artery Disease", "Pneumonia",
  "Gastric Ulcer", "Rheumatoid Arthritis", "Chronic Kidney Disease",
  "Appendicitis", "Asthma", "Anemia", "Thyroid Disorder",
  "Back Pain", "Dengue Fever",
];

const doctors = [
  "Dr. Sarah Williams", "Dr. Raj Patel",
  "Dr. James Lee", "Dr. Lisa Anderson",
];

const statuses = [
  "Under Treatment", "Recovering", "Stable",
  "Observation", "Critical", "Post-Surgery",
];

const rooms = [
  "A-101", "A-103", "A-107", "A-112",
  "B-205", "B-210", "B-215",
  "C-301", "C-305", "C-310",
  "ICU-01", "ICU-02", "S-401", "S-405",
];

const mapUserToPatient = (user) => ({
  id: user.id,
  name: `${user.firstName} ${user.lastName}`,
  firstName: user.firstName,
  lastName: user.lastName,
  age: user.age,
  gender: user.gender,
  email: user.email,
  phone: user.phone,
  image: user.image,
  disease: diseases[user.id % diseases.length],
  doctor: doctors[user.id % doctors.length],
  status: statuses[user.id % statuses.length],
  room: rooms[user.id % rooms.length],
  admittedDate: new Date(
    Date.now() - user.id * 3 * 24 * 60 * 60 * 1000
  ).toISOString().split("T")[0],
  bloodGroup: user.bloodGroup || "O+",
  address: user.address
    ? `${user.address.city}, ${user.address.state}`
    : "N/A",
});

const mapUserToDetailedPatient = (user) => {
  const base = mapUserToPatient(user);
  return {
    ...base,
    height: user.height,
    weight: user.weight,
    eyeColor: user.eyeColor,
    vitals: {
      bp: `${120 + (user.id % 30)}/${75 + (user.id % 20)}`,
      temp: `${97.5 + (user.id % 3) * 0.5}°F`,
      pulse: `${65 + (user.id % 30)}`,
      oxygen: `${95 + (user.id % 5)}%`,
    },
    medicalHistory: [
      `Annual checkup - ${2025 - (user.id % 3)}`,
      `Blood work - ${2024 + (user.id % 2)}`,
      `Previous consultation - ${2023 + (user.id % 3)}`,
      user.id % 2 === 0 ? "Allergy test - 2024" : "X-Ray - 2025",
    ],
    medications: [
      `Medication A - ${250 + (user.id % 4) * 125}mg`,
      `Medication B - ${100 + (user.id % 3) * 50}mg`,
      user.id % 3 === 0 ? "Vitamin D - 1000 IU" : "Iron Supplement - 65mg",
    ],
    notes: `Patient ${base.name} (Age: ${base.age}, ${base.gender}) admitted on ${base.admittedDate}. Currently ${base.status.toLowerCase()} in Room ${base.room}. Diagnosed with ${base.disease}. Under care of ${base.doctor}. Blood group: ${base.bloodGroup}.`,
  };
};

// ============================================================
// API FUNCTIONS
// ============================================================

// ---- Feature 1: Fetch ONE page of patients ----
// GET https://dummyjson.com/users?limit=5&skip=0
// This is called per-page, NOT for all patients at once
export const fetchPatientsPageAPI = async (limit, skip) => {
  console.log(
    `[API] GET /users?limit=${limit}&skip=${skip} — Fetching page...`
  );

  const response = await axios.get(`${BASE_URL}/users`, {
    params: {
      limit,
      skip,
      select:
        "id,firstName,lastName,age,gender,email,phone,image,bloodGroup,address",
    },
  });

  const patients = response.data.users.map(mapUserToPatient);

  console.log(
    `[API] Received ${patients.length} patients (skip=${skip}, total=${response.data.total})`
  );

  return {
    data: patients,
    total: response.data.total,
    skip: response.data.skip,
    limit: response.data.limit,
  };
};

// ---- Feature 2: Submit Patient Registration ----
// POST https://dummyjson.com/users/add
export const submitPatientAPI = async (patientData) => {
  console.log("[API] POST /users/add — Submitting:", patientData.name);

  const response = await axios.post(`${BASE_URL}/users/add`, {
    firstName: patientData.name.split(" ")[0] || patientData.name,
    lastName: patientData.name.split(" ").slice(1).join(" ") || "",
    age: patientData.age,
    disease: patientData.disease,
    doctor: patientData.doctor,
  });

  const newPatient = {
    id: response.data.id,
    name: patientData.name,
    firstName: response.data.firstName,
    lastName: response.data.lastName,
    age: response.data.age || patientData.age,
    disease: patientData.disease,
    doctor: patientData.doctor,
    room: "TBD",
    status: "New Admission",
    admittedDate: new Date().toISOString().split("T")[0],
    gender: "N/A",
    phone: "N/A",
    email: "N/A",
    image: "",
    bloodGroup: "N/A",
    address: "N/A",
  };

  console.log("[API] Patient registered with ID:", newPatient.id);
  return { data: newPatient };
};

// ---- Feature 3: Fetch Single Patient Details ----
// GET https://dummyjson.com/users/{id}
// 3-second artificial delay to demonstrate saga cancellation
export const fetchPatientDetailsAPI = async (patientId) => {
  console.log(`[API] GET /users/${patientId} — Fetching details...`);

  await new Promise((resolve) => setTimeout(resolve, 3000));

  const response = await axios.get(`${BASE_URL}/users/${patientId}`);
  const detailedPatient = mapUserToDetailedPatient(response.data);

  console.log(
    `[API] Patient #${patientId} details loaded:`,
    detailedPatient.name
  );
  return { data: detailedPatient };
};