const { NodeSDK } = require('@opentelemetry/sdk-node');
const { getNodeAutoInstrumentations } = require('@opentelemetry/auto-instrumentations-node');
const { PrometheusExporter } = require('@opentelemetry/exporter-prometheus');

function startTracing(serviceName, metricsPort) {
    const sdk = new NodeSDK({
        serviceName: serviceName,
        metricReader: new PrometheusExporter({ port: metricsPort }, () => {
            console.log(`Prometheus metrics on port ${metricsPort}`);
        }),
        instrumentations: [getNodeAutoInstrumentations()]
    });

    sdk.start();

    // Graceful shutdown
    process.on('SIGTERM', () => {
        sdk.shutdown()
            .then(() => console.log('Tracing terminated'))
            .catch((error) => console.log('Error terminating tracing', error))
            .finally(() => process.exit(0));
    });

    return sdk;
}

module.exports = { startTracing };
