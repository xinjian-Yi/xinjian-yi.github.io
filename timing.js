const navigation = performance.getEntriesByType("navigation")[0];

if (navigation && navigation.responseStart > 0) {
  const timing = {
    dns: navigation.domainLookupEnd - navigation.domainLookupStart,
    connection: navigation.connectEnd - navigation.connectStart,
    firstByte: navigation.responseStart - navigation.startTime
  };
  const formatMilliseconds = new Intl.NumberFormat("en", {
    maximumFractionDigits: 1,
    style: "unit",
    unit: "millisecond",
    unitDisplay: "short"
  });

  for (const [stage, duration] of Object.entries(timing)) {
    document.querySelector(`[data-timing="${stage}"]`).textContent = formatMilliseconds.format(duration);
  }
  document.querySelector("[data-protocol]").textContent = navigation.nextHopProtocol;
  document.querySelector("[data-note]").textContent =
    "Timings describe your browser’s navigation. A zero can indicate a reused connection or a cached lookup.";
}
