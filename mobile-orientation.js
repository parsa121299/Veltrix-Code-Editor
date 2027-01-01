(() => {
  "use strict";
  const gate = document.getElementById("orientationGate");
  const rotateButton = document.getElementById("requestLandscape");
  const continueButton = document.getElementById("continuePortrait");
  if (!gate || !rotateButton || !continueButton) return;

  const isPhone = () => window.matchMedia("(max-width: 800px), (pointer: coarse)").matches;
  const isPortrait = () => window.matchMedia("(orientation: portrait)").matches;

  function update() {
    const show = isPhone() && isPortrait() && sessionStorage.getItem("veltrix.portrait.dismissed") !== "1";
    gate.hidden = !show;
    document.body.classList.toggle("portrait-gate-active", show);
  }

  rotateButton.addEventListener("click", async () => {
    try {
      if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }
      if (screen.orientation && screen.orientation.lock) {
        await screen.orientation.lock("landscape");
      }
    } catch (error) {
      // Browsers may require a supported device, fullscreen, or physical rotation.
    }
    setTimeout(update, 250);
  });

  continueButton.addEventListener("click", () => {
    sessionStorage.setItem("veltrix.portrait.dismissed", "1");
    update();
  });

  window.addEventListener("orientationchange", update);
  window.addEventListener("resize", update);
  document.addEventListener("fullscreenchange", update);
  update();
})();