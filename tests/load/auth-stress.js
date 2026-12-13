import http from "k6/http";
import { check, sleep } from "k6";
import { Counter, Rate } from "k6/metrics";

const targetEnv = __ENV.LOAD_TEST_ENV;
const approved = __ENV.LOAD_TEST_APPROVED;
const mode = __ENV.MODE || "unique-users";
const vus = Number(__ENV.VUS || 5);
const usersJson = __ENV.TEST_USERS_JSON;
const webBaseUrl = __ENV.WEB_BASE_URL;
const apiBaseUrl = __ENV.API_BASE_URL;

if (approved !== "YES") {
  throw new Error("Set LOAD_TEST_APPROVED=YES only after approving this non-production run.");
}

if (targetEnv !== "local" && targetEnv !== "staging") {
  throw new Error("LOAD_TEST_ENV must be local or staging; production is not supported.");
}

if (!Number.isInteger(vus) || vus < 1 || vus > 100) {
  throw new Error("VUS must be an integer from 1 to 100.");
}

if (!["unique-users", "one-user-three-devices", "ten-users-two-devices", "logout"].includes(mode)) {
  throw new Error("MODE must be a supported test scenario.");
}

if (!usersJson || !webBaseUrl || !apiBaseUrl) {
  throw new Error("Set TEST_USERS_JSON, WEB_BASE_URL, and API_BASE_URL.");
}

function parseBaseUrl(value, label) {
  const match = /^(https?):\/\/([^/?#]+)\/?$/i.exec(value);
  if (!match || match[2].includes("@")) {
    throw new Error(`${label} must be an HTTP(S) origin without credentials or a path.`);
  }

  const authority = match[2];
  const ipv6Match = /^(\[[^\]]+\])(?::\d+)?$/.exec(authority);
  const hostMatch = /^([^:]+)(?::\d+)?$/.exec(authority);
  const hostname = ipv6Match ? ipv6Match[1] : hostMatch?.[1];
  if (!hostname) {
    throw new Error(`${label} must contain a valid hostname.`);
  }

  const protocol = `${match[1].toLowerCase()}:`;
  return {
    origin: `${protocol}//${authority}`,
    hostname: hostname.toLowerCase(),
    protocol,
  };
}

const webTarget = parseBaseUrl(webBaseUrl, "WEB_BASE_URL");
const apiTarget = parseBaseUrl(apiBaseUrl, "API_BASE_URL");
const loopbackHosts = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

if (targetEnv === "local") {
  if (!loopbackHosts.has(webTarget.hostname) || !loopbackHosts.has(apiTarget.hostname)) {
    throw new Error("Local mode only permits loopback WEB_BASE_URL and API_BASE_URL hosts.");
  }
} else {
  if (
    webTarget.protocol !== "https:" ||
    apiTarget.protocol !== "https:" ||
    loopbackHosts.has(webTarget.hostname) ||
    loopbackHosts.has(apiTarget.hostname)
  ) {
    throw new Error("Staging mode requires HTTPS and explicit non-loopback staging hosts.");
  }

  const allowedHosts = new Set(
    (__ENV.STAGING_HOST_ALLOWLIST || "")
      .split(",")
      .map((host) => host.trim().toLowerCase())
      .filter(Boolean),
  );

  if (
    allowedHosts.size === 0 ||
    !allowedHosts.has(webTarget.hostname.toLowerCase()) ||
    !allowedHosts.has(apiTarget.hostname.toLowerCase())
  ) {
    throw new Error("Add both exact staging hostnames to STAGING_HOST_ALLOWLIST.");
  }
}

let users;
try {
  users = JSON.parse(usersJson);
} catch {
  throw new Error("TEST_USERS_JSON must be a JSON array of dedicated test accounts.");
}

if (
  !Array.isArray(users) ||
  users.length === 0 ||
  users.some(
    (user) =>
      !user ||
      typeof user.email !== "string" ||
      typeof user.password !== "string" ||
      user.email.length === 0 ||
      user.password.length === 0,
  )
) {
  throw new Error("Each test account must contain non-empty email and password fields.");
}

if (mode === "one-user-three-devices" && vus !== 3) {
  throw new Error("one-user-three-devices requires exactly VUS=3.");
}

if (mode === "ten-users-two-devices" && vus !== 20) {
  throw new Error("ten-users-two-devices requires exactly VUS=20.");
}

const requiredUsers =
  mode === "one-user-three-devices"
    ? 1
    : mode === "ten-users-two-devices"
      ? 10
      : vus;

if (users.length < requiredUsers) {
  throw new Error(`This mode requires at least ${requiredUsers} dedicated test accounts.`);
}

const responseCounts = new Counter("response_counts");
const loginSuccess = new Rate("login_success");
const sessionSuccess = new Rate("session_success");
const tokenSuccess = new Rate("token_success");
const apiSuccess = new Rate("api_success");
const logoutSuccess = new Rate("logout_success");
const sessionAbsentAfterLogout = new Rate("session_absent_after_logout");

export const options = {
  scenarios: {
    auth_journey: {
      executor: "per-vu-iterations",
      vus,
      iterations: 1,
      maxDuration: "10m",
    },
  },
  summaryTrendStats: ["avg", "min", "med", "max", "p(95)", "p(99)"],
};

function accountForVu(vu) {
  if (mode === "one-user-three-devices") {
    return users[0];
  }
  if (mode === "ten-users-two-devices") {
    return users[Math.floor((vu - 1) / 2)];
  }
  return users[vu - 1];
}

function recordResponse(response, step) {
  responseCounts.add(1, {
    step,
    status: String(response.status),
  });
}

function hasAuthenticatedSession(response) {
  try {
    const body = response.json();
    return response.status === 200 && Boolean(body && body.session && body.user);
  } catch {
    return false;
  }
}

function hasNoSession(response) {
  try {
    const body = response.json();
    return response.status === 200 && (!body || !body.user || !body.session);
  } catch {
    return response.status === 200 && response.body === "";
  }
}

function authRequestParams(step) {
  return {
    tags: { step },
    timeout: "30s",
  };
}

export default function authJourney() {
  const user = accountForVu(__VU);
  const loginResponse = http.post(
    `${webTarget.origin}/api/auth/sign-in/email`,
    JSON.stringify({
      email: user.email,
      password: user.password,
    }),
    {
      ...authRequestParams("login"),
      headers: { "Content-Type": "application/json" },
    },
  );
  recordResponse(loginResponse, "login");

  const loggedIn = check(loginResponse, {
    "login returns HTTP 200": (response) => response.status === 200,
  });
  loginSuccess.add(loggedIn);

  if (!loggedIn) {
    return;
  }

  if (mode === "one-user-three-devices" || mode === "ten-users-two-devices") {
    sleep(2);
  }

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const sessionResponse = http.get(
      `${webTarget.origin}/api/auth/get-session`,
      authRequestParams("get-session"),
    );
    recordResponse(sessionResponse, "get-session");
    const retrieved = check(sessionResponse, {
      "session endpoint returns an authenticated session": hasAuthenticatedSession,
    });
    sessionSuccess.add(retrieved);
  }

  const tokenResponse = http.get(
    `${webTarget.origin}/api/auth/token`,
    authRequestParams("get-token"),
  );
  recordResponse(tokenResponse, "get-token");

  let token;
  try {
    token = tokenResponse.json("token");
  } catch {
    token = null;
  }

  const gotToken =
    tokenResponse.status === 200 && typeof token === "string" && token.length > 0;
  check(tokenResponse, {
    "JWT endpoint returns a token": () => gotToken,
  });
  tokenSuccess.add(gotToken);

  if (gotToken) {
    const apiResponse = http.get(`${apiTarget.origin}/api/customer/orders`, {
      tags: { step: "protected-api" },
      timeout: "30s",
      headers: { Authorization: `Bearer ${token}` },
    });
    recordResponse(apiResponse, "protected-api");
    const apiOk = check(apiResponse, {
      "authenticated API request returns 2xx": (response) =>
        response.status >= 200 && response.status < 300,
    });
    apiSuccess.add(apiOk);
  } else {
    apiSuccess.add(false);
  }

  if (mode === "logout") {
    const logoutResponse = http.post(
      `${webTarget.origin}/api/auth/sign-out`,
      null,
      authRequestParams("logout"),
    );
    recordResponse(logoutResponse, "logout");
    const loggedOut = check(logoutResponse, {
      "logout returns HTTP 200": (response) => response.status === 200,
    });
    logoutSuccess.add(loggedOut);

    const afterLogoutResponse = http.get(
      `${webTarget.origin}/api/auth/get-session`,
      authRequestParams("session-after-logout"),
    );
    recordResponse(afterLogoutResponse, "session-after-logout");
    const absent = check(afterLogoutResponse, {
      "session is absent after logout": hasNoSession,
    });
    sessionAbsentAfterLogout.add(absent);
  }
}
