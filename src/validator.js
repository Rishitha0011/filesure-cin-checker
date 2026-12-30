const STATES = {
  AP: "Andhra Pradesh",
  AR: "Arunachal Pradesh",
  AS: "Assam",
  BR: "Bihar",
  CG: "Chhattisgarh",
  CH: "Chandigarh",
  DL: "Delhi",
  DN: "Dadra and Nagar Haveli",
  DD: "Daman and Diu",
  GA: "Goa",
  GJ: "Gujarat",
  HR: "Haryana",
  HP: "Himachal Pradesh",
  JK: "Jammu and Kashmir",
  KA: "Karnataka",
  KL: "Kerala",
  LA: "Ladakh",
  MH: "Maharashtra",
  ML: "Meghalaya",
  MN: "Manipur",
  MP: "Madhya Pradesh",
  MZ: "Mizoram",
  NL: "Nagaland",
  OR: "Odisha",
  OD: "Odisha",
  PB: "Punjab",
  PY: "Puducherry",
  RJ: "Rajasthan",
  SK: "Sikkim",
  TN: "Tamil Nadu",
  TR: "Tripura",
  TS: "Telangana",
  TG: "Telangana",
  UP: "Uttar Pradesh",
  UK: "Uttarakhand",
  WB: "West Bengal",
  AN: "Andaman and Nicobar Islands",
  LD: "Lakshadweep",
  UT: "Uttarakhand",
  CT: "Chhattisgarh"
};

const COMPANY_TYPES = {
  PLC: "Public Limited Company",
  PTC: "Private Limited Company",
  OPC: "One Person Company",
  GOI: "Central Government Company",
  SGC: "State Government Company",
  NPL: "Non-profit Company",
  GAP: "Public Company Limited by Guarantee",
  GAT: "Private Company Limited by Guarantee",
  ULL: "Public Unlimited Company",
  ULT: "Private Unlimited Company",
  FLC: "Foreign Company Classification",
  FTC: "Foreign Company Classification"
};

function invalid(input, errors) {
  return {
    input,
    valid: false,
    errors
  };
}

export function validateIdentifier(value) {
  const input = value.trim().toUpperCase();

  if (!input) {
    return invalid(input, ["Enter a CIN or LLPIN."]);
  }

  // LLPIN format: AAA-1234
  if (/^[A-Z]{3}-\d{4}$/.test(input)) {
    return {
      input,
      valid: true,
      entity: "LLP",
      listing: "Not applicable",
      state: "Not encoded in LLPIN",
      year: "Not encoded in LLPIN",
      companyType: "Limited Liability Partnership",
      errors: []
    };
  }

  // Detect incorrectly formatted LLPINs
  // Detect incorrectly formatted LLPINs
// Detect incorrectly formatted LLPINs
if (input.includes("-") || input.length === 8) {
  const errors = [];

  if (input.length !== 8) {
    errors.push(
      "LLPIN must contain exactly 8 characters, including the hyphen."
    );
  }

  if (!/^[A-Z]{3}/.test(input)) {
    errors.push("First 3 characters must be letters.");
  }

  if (input[3] !== "-") {
    errors.push("4th character must be a hyphen (-).");
  }

  if (!/^\d{4}$/.test(input.slice(4))) {
    errors.push("Last 4 characters must be digits.");
  }

  return invalid(
    input,
    errors.length ? errors : ["Invalid LLPIN format."]
  );
}

  // CIN validation
  const errors = [];

  if (input.length !== 21) {
    errors.push(
      `CIN must contain exactly 21 characters. Received ${input.length}.`
    );
  }

  if (!/^[LU]/.test(input)) {
    errors.push("1st character must be L (listed) or U (unlisted).");
  }

  if (!/^\d{5}$/.test(input.slice(1, 6))) {
    errors.push("Characters 2–6 must be a 5-digit industry code.");
  }

  const stateCode = input.slice(6, 8);

  if (!STATES[stateCode]) {
    errors.push(`Unknown state code: ${stateCode || "missing"}.`);
  }

  const yearText = input.slice(8, 12);
  const year = Number(yearText);

  if (!/^\d{4}$/.test(yearText)) {
    errors.push("Characters 9–12 must be a 4-digit incorporation year.");
  } else if (year < 1857 || year > new Date().getFullYear()) {
    errors.push("Incorporation year is outside the accepted range.");
  }

  const typeCode = input.slice(12, 15);

  if (!COMPANY_TYPES[typeCode]) {
    errors.push(`Unknown company type code: ${typeCode || "missing"}.`);
  }

  if (!/^\d{6}$/.test(input.slice(15, 21))) {
    errors.push("Last 6 characters must be the registration number.");
  }

  if (errors.length > 0) {
    return invalid(input, errors);
  }

  return {
    input,
    valid: true,
    entity: "Company",
    listing: input[0] === "L" ? "Listed" : "Unlisted",
    state: STATES[stateCode],
    year: yearText,
    companyType: COMPANY_TYPES[typeCode],
    industryCode: input.slice(1, 6),
    registrationNumber: input.slice(15),
    errors: []
  };
}

export function validateBatch(text) {
  return text
    .split(/\r?\n/)
    .filter((line) => line.trim())
    .map(validateIdentifier);
}