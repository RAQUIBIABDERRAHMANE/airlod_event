// Comprehensive end-to-end automated verification script
const BASE_URL = "http://127.0.0.1:3000";

async function runTests() {
  console.log("=== STARTING END-TO-END VERIFICATION ===");

  // 1. Check Event Info API
  console.log("\n[1] Testing GET /api/event/info...");
  const infoRes = await fetch(`${BASE_URL}/api/event/info`);
  const info = await infoRes.json();
  console.log("Status:", infoRes.status);
  console.log("Title:", info.title);
  console.log("Registered count:", info.registeredCount);
  console.log("Remaining spots:", info.remainingSpots);
  if (!info.title || info.registeredCount === undefined) {
    throw new Error("Event info failed");
  }

  // 2. Register a new test participant (3 fields only: fullName, email, stagiaireClass)
  console.log("\n[2] Testing POST /api/register (New registration)...");
  const testEmail = `test.student.${Date.now()}@ofppt-edu.ma`;
  const regPayload = {
    fullName: "Kawtar Bennani",
    email: testEmail,
    stagiaireClass: "DEVOWFS201",
  };

  const regRes = await fetch(`${BASE_URL}/api/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(regPayload),
  });
  const regData = await regRes.json();
  console.log("Status:", regRes.status);
  console.log("Success:", regData.success);
  console.log("Ticket Ref:", regData.participant?.ticketNumber);
  console.log("Class:", regData.participant?.stagiaireClass);
  if (
    regRes.status !== 201 ||
    !regData.participant?.ticketNumber ||
    regData.participant?.stagiaireClass !== "DEVOWFS201"
  ) {
    throw new Error("Registration failed: " + JSON.stringify(regData));
  }

  // 3. Test duplicate prevention
  console.log("\n[3] Testing duplicate email rejection...");
  const dupRes = await fetch(`${BASE_URL}/api/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(regPayload),
  });
  const dupData = await dupRes.json();
  console.log("Status:", dupRes.status, "(expected 409)");
  console.log("Message:", dupData.error);
  if (dupRes.status !== 409) {
    throw new Error("Duplicate email prevention failed!");
  }

  // 4. Test ticket lookup API
  console.log("\n[4] Testing GET /api/ticket/[ticketNumber]...");
  const ticketRes = await fetch(
    `${BASE_URL}/api/ticket/${encodeURIComponent(regData.participant.ticketNumber)}`
  );
  const ticketData = await ticketRes.json();
  console.log("Status:", ticketRes.status);
  console.log("Found Participant:", ticketData.participant?.fullName);
  if (ticketRes.status !== 200 || ticketData.participant?.fullName !== "Kawtar Bennani") {
    throw new Error("Ticket lookup failed");
  }

  // 5. Test Admin Login with initial credentials
  console.log("\n[5] Testing Admin Login (ofppt@ofppt.ma / ofppt@2026)...");
  const loginRes = await fetch(`${BASE_URL}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "ofppt@ofppt.ma",
      password: "ofppt@2026",
    }),
  });
  const loginData = await loginRes.json();
  console.log("Status:", loginRes.status);
  console.log("Admin email:", loginData.admin?.email);
  console.log("mustChangePassword:", loginData.admin?.mustChangePassword);

  const cookieHeader = loginRes.headers.get("set-cookie");
  if (!cookieHeader || loginRes.status !== 200) {
    throw new Error("Admin login failed");
  }
  const sessionCookie = cookieHeader.split(";")[0];

  // 6. Test Admin Overview Stats
  console.log("\n[6] Testing GET /api/admin/overview (Authenticated)...");
  const overviewRes = await fetch(`${BASE_URL}/api/admin/overview`, {
    headers: { Cookie: sessionCookie },
  });
  const overviewData = await overviewRes.json();
  console.log("Status:", overviewRes.status);
  console.log("Total in overview:", overviewData.stats?.total);
  console.log("Classes breakdown count:", overviewData.charts?.byClass?.length);

  // 7. Test Admin Participants Search & List
  console.log("\n[7] Testing GET /api/admin/participants?search=Kawtar...");
  const listRes = await fetch(`${BASE_URL}/api/admin/participants?search=Kawtar`, {
    headers: { Cookie: sessionCookie },
  });
  const listData = await listRes.json();
  console.log("Status:", listRes.status);
  console.log("Matched participants count:", listData.total);
  if (listData.total < 1) {
    throw new Error("Search failed to find newly registered student");
  }

  // 8. Test Export CSV
  console.log("\n[8] Testing GET /api/admin/participants/export...");
  const exportRes = await fetch(`${BASE_URL}/api/admin/participants/export`, {
    headers: { Cookie: sessionCookie },
  });
  const csvText = await exportRes.text();
  console.log("Status:", exportRes.status);
  console.log("CSV length (bytes):", csvText.length);
  console.log("CSV preview:", csvText.substring(0, 150));
  if (exportRes.status !== 200 || !csvText.includes("Nom Complet") || !csvText.includes("Classe")) {
    throw new Error("CSV Export failed");
  }

  // 9. Test Participant Status Update
  console.log("\n[9] Testing PUT /api/admin/participants/[id] (Mark ATTENDED)...");
  const updateRes = await fetch(`${BASE_URL}/api/admin/participants/${regData.participant.id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Cookie: sessionCookie,
    },
    body: JSON.stringify({ status: "ATTENDED" }),
  });
  const updateData = await updateRes.json();
  console.log("Status:", updateRes.status);
  console.log("New participant status:", updateData.participant?.status);
  if (updateData.participant?.status !== "ATTENDED") {
    throw new Error("Participant status update failed");
  }

  // 10. Clean up temporary test participant
  console.log("\n[10] Cleaning up temporary test participant...");
  const delRes = await fetch(`${BASE_URL}/api/admin/participants/${regData.participant.id}`, {
    method: "DELETE",
    headers: { Cookie: sessionCookie },
  });
  console.log("Delete status:", delRes.status);
  if (delRes.status !== 200) {
    throw new Error("Cleanup delete failed");
  }

  console.log("\n=========================================");
  console.log(">>> ALL END-TO-END TESTS PASSED 100%! <<<");
  console.log("=========================================\n");
}

runTests().catch((e) => {
  console.error("Test failed:", e);
  process.exit(1);
});
