/* Windows only. Speakers there go to sleep when it is quiet and lose the next short sound.
   After the first press, a hum too low and too soft to hear keeps them awake.
   It gets slightly stronger when the pointer is over a button, so they are ready before the click. */
(function () {
  'use strict';
  if (!/^Win/.test(navigator.platform || '')) return;
  var Ctx = window.AudioContext || window.webkitAudioContext, ctx, gain, SOFT = 0.00025, READY = 0.003;
  if (!Ctx) return;
  function on() { try { return localStorage.getItem('pe-sound') !== 'off'; } catch (e) { return true; } }
  function run() {
    try {
      if (!on() || document.hidden) { if (ctx && ctx.state === 'running') ctx.suspend(); return; }
      if (!ctx) {
        ctx = new Ctx(); gain = ctx.createGain(); gain.gain.value = READY;
        var hum = ctx.createOscillator(); hum.frequency.value = 40;
        hum.connect(gain); gain.connect(ctx.destination); hum.start();
        gain.gain.setTargetAtTime(SOFT, ctx.currentTime + 0.5, 0.05);
      } else if (ctx.state !== 'running') ctx.resume();
    } catch (e) {}
  }
  function press() { run(); }
  addEventListener('pointerdown', press, { passive: true, capture: true });
  addEventListener('keydown', press, { passive: true, capture: true });
  /* after the sound button has saved its new setting, and its own beep has finished */
  addEventListener('click', function () { setTimeout(run, 400); });
  document.addEventListener('visibilitychange', function () { if (ctx) run(); });
  document.addEventListener('pointerover', function (e) {
    if (!ctx || ctx.state !== 'running' || !e.target.closest || !e.target.closest('button')) return;
    var t = ctx.currentTime;
    gain.gain.cancelScheduledValues(t); gain.gain.setTargetAtTime(READY, t, 0.01); gain.gain.setTargetAtTime(SOFT, t + 1.5, 0.05);
  }, { passive: true });
})();
