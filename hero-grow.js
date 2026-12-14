// TEST: hero image grows to most of the screen on scroll. See hero-grow.css for how to remove.
(() => {
  const root = document.documentElement;
  const wrapper = document.querySelector(".hero-image-wrapper");
  const frame = wrapper?.querySelector(".hero-frame");
  const map = frame?.querySelector("iframe");
  if (!map) return;

  // Sizes below are in the map picture's own pixels (2000 x 1200)
  const MAP = { width: 2000, height: 1200 };
  const ROUTE = { x: 1000, y: 612, width: 1400, height: 1000 };   // centre of the route, and the room it needs
  const SCROLL_SCREENS = 1;        // screen heights of scrolling the growth takes
  const HOLD_SCREENS = 0.3;        // then it stays at full size for this much
  const FILL = 0.9;                // how much of the screen it takes up when fully grown
  const START_ZOOM = 1.1;          // map starts slightly zoomed and settles as it opens
  const PHONE = 640;               // screens this narrow get a short grow and no blur
  const PHONE_SCROLL_SCREENS = 0.2;
  const PHONE_GAP = 8;             // space left at each side when grown on a phone
  const SMOOTHING = 0.12;          // how quickly it catches up with the scroll (1 = instantly)
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  // Measures CSS 100vh, which stays put when a phone's address bar slides away
  const probe = document.createElement("div");
  probe.style.cssText = "position:fixed;top:0;height:100vh;width:0;visibility:hidden;pointer-events:none";
  document.body.appendChild(probe);

  const backdrop = document.createElement("div");
  backdrop.className = "hero-grow-backdrop";
  backdrop.setAttribute("aria-hidden", "true");

  let size, running = false, current = 0;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const target = () => clamp((scrollY - size.start) / size.distance, 0, 1);

  // Keeps the play-again button on screen when the map is cropped
  function placeButton(right, bottom) {
    const button = map.contentDocument?.getElementById("loop");
    if (!button) return;
    button.style.right = right + "px";
    button.style.bottom = bottom + "px";
  }

  function draw() {
    const p = current * current * (3 - 2 * current);        // ease in and out
    const width = lerp(size.width, size.fullWidth, p);
    const height = lerp(size.height, size.fullHeight, p);
    frame.style.top = lerp(size.pinTop, size.endTop, p) + "px";
    frame.style.width = width + "px";
    frame.style.height = height + "px";
    frame.style.marginLeft = lerp(size.left, size.endLeft, p) + "px";
    frame.style.borderRadius = lerp(8, 16, p) + "px";

    // Fill the frame, unless that would cut into the route
    const cover = Math.max(width / MAP.width, height / MAP.height);
    const fit = Math.min(width / ROUTE.width, height / ROUTE.height);
    const scale = Math.min(cover, fit) * lerp(START_ZOOM, 1, p);
    const w = MAP.width * scale, h = MAP.height * scale;
    // Centre the route as far as the map's edges allow
    const x = w >= width ? clamp(width / 2 - ROUTE.x * scale, width - w, 0) : (width - w) / 2;
    const y = h >= height ? clamp(height / 2 - ROUTE.y * scale, height - h, 0) : (height - h) / 2;
    Object.assign(map.style, { width: w + "px", height: h + "px", left: x + "px", top: y + "px" });
    // Soften the map's edges where the blurred backdrop shows
    map.style.maskImage = h < height - 1
      ? "linear-gradient(transparent, #000 9%, #000 91%, transparent)" : "";
    placeButton(Math.max(0, x + w - width) + 12, Math.max(0, y + h - height) + 12);
  }

  // Eases towards the scroll position, then stops until the next scroll
  function step() {
    running = false;
    if (!size) return;
    const goal = target();
    current += (goal - current) * SMOOTHING;
    if (Math.abs(goal - current) < 0.001) current = goal;
    draw();
    if (current !== goal) run();
  }

  function run() {
    if (!running) { running = true; requestAnimationFrame(step); }
  }

  function reset() {
    size = null;
    root.classList.remove("hero-grow");
    wrapper.style.height = "";
    frame.removeAttribute("style");
    map.removeAttribute("style");
    backdrop.remove();
    map.contentDocument?.getElementById("loop")?.removeAttribute("style");
  }

  function measure() {
    reset();
    if (reducedMotion.matches) return;

    // Read the normal layout first, so the start looks exactly as it did
    const box = frame.getBoundingClientRect();
    const wrapperBox = wrapper.getBoundingClientRect();
    const screenHeight = probe.offsetHeight;
    const header = document.querySelector("site-header");
    const headerHeight = header ? header.offsetHeight + parseFloat(getComputedStyle(header).top) : 0;
    const room = screenHeight - headerHeight;     // screen space under the sticky header
    // Shrink width and height by the same amount: changing only the height leaves gaps at the sides
    const fit = FILL * room / screenHeight;
    const phone = root.clientWidth <= PHONE;
    const fullWidth = phone ? root.clientWidth - 2 * PHONE_GAP : root.clientWidth * fit;
    // A phone frame only gets as tall as the map can fill with the whole route showing
    const fullHeight = phone ? fullWidth * MAP.height / ROUTE.width : screenHeight * fit;
    const endTop = headerHeight + (room - fullHeight) / 2;
    const imageTop = box.top + scrollY;
    // Pin once the image reaches the middle of the screen (or at once if it starts higher)
    const pinTop = Math.max(headerHeight, Math.min(imageTop, headerHeight + (room - box.height) / 2));
    const distance = screenHeight * (phone ? PHONE_SCROLL_SCREENS : SCROLL_SCREENS);
    const hold = screenHeight * (phone ? 0 : HOLD_SCREENS);

    size = {
      width: box.width,
      height: box.height,
      left: box.left - wrapperBox.left,
      endLeft: (root.clientWidth - fullWidth) / 2 - wrapperBox.left,
      fullWidth,
      fullHeight,
      pinTop,
      endTop,
      distance,
      start: Math.max(0, imageTop - pinTop),
    };
    root.classList.add("hero-grow");
    if (!phone) frame.prepend(backdrop);
    // Room to stay pinned while it grows, then hold at full size
    wrapper.style.height = distance + hold + endTop + fullHeight - pinTop + "px";
    current = target();
    draw();
  }

  addEventListener("scroll", run, { passive: true });

  // Phones fire resize when the address bar moves; only re-measure for real changes
  let lastWidth = root.clientWidth, lastHeight = probe.offsetHeight;
  addEventListener("resize", () => {
    if (root.clientWidth === lastWidth && probe.offsetHeight === lastHeight) return;
    lastWidth = root.clientWidth;
    lastHeight = probe.offsetHeight;
    measure();
  });

  reducedMotion.addEventListener("change", measure);
  new ResizeObserver(measure).observe(document.querySelector(".hero-top"));   // text above can move the image
  addEventListener("load", measure);
  map.addEventListener("load", measure);
})();
