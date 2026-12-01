export async function installAudioMeter(page) {
  // Capture PCM on the audio rendering thread, even when scrolling delays the main thread.
  const meterSource = `registerProcessor("level-meter", class extends AudioWorkletProcessor {
      process(inputs) {
        if (inputs[0]?.[0]?.some(sample => Math.abs(sample) > 0.0001)) this.port.postMessage(1);
        return true;
      }
    });`;
  await page.addInitScript(source => {
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (target, ...args) {
      if (target === this.context.destination && this.context instanceof AudioContext && !window.outputProbe) {
        const probe = window.outputProbe = { buffersWithSignal: 0, ready: false };
        const moduleURL = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
        this.context.audioWorklet.addModule(moduleURL).then(() => {
          const monitor = new AudioWorkletNode(this.context, "level-meter");
          monitor.port.onmessage = () => { probe.buffersWithSignal++; };
          connect.call(this, monitor);
          connect.call(monitor, target); // the meter's own output stays silent
          probe.monitor = monitor;
          probe.ready = true;
        }).finally(() => URL.revokeObjectURL(moduleURL));
      }
      return connect.call(this, target, ...args);
    };
  }, meterSource);
}
