interface MetricSink {
  increment(name: string, tags?: Record<string, string>): void;
  observe(name: string, value: number, tags?: Record<string, string>): void;
}

// Placeholder sink; replace with Prometheus/OpenTelemetry as needed.
class ConsoleSink implements MetricSink {
  increment(name: string, tags?: Record<string, string>): void {
    // eslint-disable-next-line no-console
    console.log(JSON.stringify({ metric: name, type: "counter", tags: tags || {} }));
  }

  observe(name: string, value: number, tags?: Record<string, string>): void {
    // eslint-disable-next-line no-console
    console.log(JSON.stringify({ metric: name, type: "histogram", value, tags: tags || {} }));
  }
}

const sink: MetricSink = new ConsoleSink();

export const metrics = {
  increment: sink.increment.bind(sink),
  observe: sink.observe.bind(sink),
};

