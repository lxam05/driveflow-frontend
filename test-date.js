/* Saves the test date picked on the home page to the signed-in account. Signed-out visitors keep it
   in this browser until they sign up or log in, which lands them on a page that loads this file. */
window.dfSendTestDate = async function () {
  const saved = localStorage.getItem("df_test"), token = localStorage.getItem("auth_token");
  if (!saved || !token) return;
  const local = location.hostname === "localhost" || location.hostname === "127.0.0.1";
  const api = local ? "http://localhost:8080" : "https://driving-test-backend-production.up.railway.app";
  try {
    const res = await fetch(api + "/auth/test-date", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
      body: saved
    });
    // Once saved it's forgotten here, so it can't attach to someone else who logs in on this device
    if (res.ok && localStorage.getItem("df_test") === saved) localStorage.removeItem("df_test");
  } catch (e) {} // offline: the next visit tries again
};
window.dfSendTestDate();
