using System.Text.Json;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.Extensions.Diagnostics.HealthChecks;
using OpenTelemetry.Exporter;
using OpenTelemetry.Logs;
using OpenTelemetry.Metrics;
using OpenTelemetry.Resources;
using OpenTelemetry.Trace;
using VerveStore.Application.Observability;
using VerveStore.Infrastructure.Data;

namespace VerveStore.Api.Configuration;

public static class ObservabilityExtensions
{
    public static WebApplicationBuilder AddVerveObservability(this WebApplicationBuilder builder)
    {
        builder.Services.AddSingleton<IVerveMetrics, VerveMetrics>();

        // Health Checks (Liveness + SQL Server Readiness)
        builder.Services
            .AddHealthChecks()
            .AddDbContextCheck<AppDbContext>(
                name: "sqlserver",
                failureStatus: HealthStatus.Unhealthy,
                tags: ["ready"]);

        var otelEnabled = !string.Equals(
            builder.Configuration["OTEL_ENABLED"],
            "false",
            StringComparison.OrdinalIgnoreCase);

        if (!otelEnabled)
            return builder;

        var serviceName = builder.Configuration["OTEL_SERVICE_NAME"];
        if (string.IsNullOrWhiteSpace(serviceName))
            serviceName = "VerveStore.Api";

        var otlpEndpoint = builder.Configuration["OTEL_EXPORTER_OTLP_ENDPOINT"];
        if (string.IsNullOrWhiteSpace(otlpEndpoint))
            otlpEndpoint = "http://localhost:4317";

        var otlpHeaders = builder.Configuration["OTEL_EXPORTER_OTLP_HEADERS"];
        var protocolRaw = builder.Configuration["OTEL_EXPORTER_OTLP_PROTOCOL"];
        var otlpProtocol = string.Equals(protocolRaw, "http/protobuf", StringComparison.OrdinalIgnoreCase)
            ? OtlpExportProtocol.HttpProtobuf
            : OtlpExportProtocol.Grpc;

        var resourceBuilder = ResourceBuilder.CreateDefault()
            .AddService(
                serviceName: serviceName,
                serviceVersion: "1.0.0")
            .AddAttributes(new Dictionary<string, object>
            {
                ["deployment.environment"] = builder.Environment.EnvironmentName
            });

        void ConfigureOtlp(OtlpExporterOptions options)
        {
            options.Endpoint = new Uri(otlpEndpoint);
            options.Protocol = otlpProtocol;
            if (!string.IsNullOrWhiteSpace(otlpHeaders))
            {
                options.Headers = otlpHeaders;
            }
        }

        builder.Services
            .AddOpenTelemetry()
            .ConfigureResource(r => r
                .AddService(serviceName: serviceName, serviceVersion: "1.0.0")
                .AddAttributes(new Dictionary<string, object>
                {
                    ["deployment.environment"] = builder.Environment.EnvironmentName
                }))
            .WithTracing(tracing =>
            {
                tracing
                    .AddSource(serviceName)
                    .AddAspNetCoreInstrumentation(options =>
                    {
                        options.RecordException = true;
                        options.Filter = ctx =>
                            !ctx.Request.Path.StartsWithSegments("/swagger") &&
                            !ctx.Request.Path.StartsWithSegments("/api/health");
                    })
                    .AddHttpClientInstrumentation(options =>
                    {
                        options.RecordException = true;
                    })
                    .AddOtlpExporter(ConfigureOtlp);
            })
            .WithMetrics(metrics =>
            {
                metrics
                    .AddAspNetCoreInstrumentation()
                    .AddHttpClientInstrumentation()
                    .AddMeter("System.Runtime")
                    .AddMeter(VerveMetrics.MeterName)
                    .AddOtlpExporter(ConfigureOtlp);
            });

        builder.Logging.AddOpenTelemetry(logging =>
        {
            logging.SetResourceBuilder(resourceBuilder);
            logging.IncludeFormattedMessage = true;
            logging.IncludeScopes = true;
            logging.ParseStateValues = true;
            logging.AddOtlpExporter(ConfigureOtlp);
        });

        return builder;
    }

    public static WebApplication MapVerveHealthChecks(this WebApplication app)
    {
        app.MapHealthChecks("/api/health", new HealthCheckOptions
        {
            Predicate = _ => false,
            ResponseWriter = WriteHealthResponseAsync
        });

        app.MapHealthChecks("/api/health/ready", new HealthCheckOptions
        {
            Predicate = check => check.Tags.Contains("ready"),
            ResponseWriter = WriteHealthResponseAsync
        });

        return app;
    }

    private static Task WriteHealthResponseAsync(HttpContext context, HealthReport report)
    {
        context.Response.ContentType = "application/json";

        var payload = JsonSerializer.Serialize(new
        {
            status = report.Status == HealthStatus.Healthy ? "ok" : report.Status.ToString().ToLowerInvariant(),
            service = "VerveStore.Api",
            utc = DateTime.UtcNow,
            checks = report.Entries.ToDictionary(
                e => e.Key,
                e => new
                {
                    status = e.Value.Status.ToString().ToLowerInvariant(),
                    durationMs = Math.Round(e.Value.Duration.TotalMilliseconds, 2)
                })
        });

        return context.Response.WriteAsync(payload);
    }
}
