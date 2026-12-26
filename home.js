/* Home page: the moving hero route */
(() => {
  // The floating header stays out of the way on the map, and drops in once you scroll
  const header = document.querySelector("site-header");
  const showHeader = () => header?.classList.toggle("away", scrollY < 80);
  addEventListener("scroll", showHeader, { passive: true });
  showHeader();
  if (localStorage.getItem("auth_token")) {
    const login = document.querySelector(".hero-login");
    if (login) { login.textContent = "Dashboard"; login.href = "dashboard.html"; }
  }

  // The car drives the route on a loop; anyone who prefers less motion sees the whole route, still
  const map = document.querySelector(".hero-map svg");
  if (map && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const line = map.querySelector(".line"), car = map.querySelector(".car"), length = line.getTotalLength();
    line.style.strokeDasharray = length;
    car.style.display = "block";
    let start;
    const draw = (t) => {
      line.style.strokeDashoffset = length * (1 - t);
      const a = line.getPointAtLength(length * t), b = line.getPointAtLength(Math.min(length, length * t + 6)), c = line.getPointAtLength(Math.max(0, length * t - 6));
      car.setAttribute("transform", `translate(${a.x} ${a.y}) rotate(${Math.atan2(b.y - c.y, b.x - c.x) * 180 / Math.PI})`);
    };
    const frame = (now) => {
      start ??= now;
      draw(Math.min(1, ((now - start) / 1000 % 11) / 9));
      requestAnimationFrame(frame);
    };
    draw(0);
    requestAnimationFrame(frame);
  }
})();
