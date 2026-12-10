using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VerveStore.Application.Observability;

namespace VerveStore.Api.Controllers;

public sealed record FrontendTelemetryEvent(
    string Kind,
    string Route,
    string? MetricName = null,
    double? Value = null,
    string? ErrorType = null);

[ApiController]
[Route("api/telemetry")]
public sealed partial class TelemetryController : ControllerBase
{
    private static readonly HashSet<string> AllowedWebVitals = new(StringComparer.OrdinalIgnoreCase)
    {
        "LCP", "FCP", "CLS", "INP", "TTFB"
    };

    private static readonly HashSet<string> AllowedErrorTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        "runtime_error", "unhandled_rejection", "api_error"
    };

    private readonly IVerveMetrics _metrics;
    private readonly ILogger<TelemetryController> _logger;

    public TelemetryController(IVerveMetrics metrics, ILogger<TelemetryController> logger)
    {
        _metrics = metrics;
        _logger = logger;
    }

    /// <summary>
    /// Recebe eventos técnicos anônimos do front-end (Web Vitals, navegação e erros JS).
    /// Nenhum dado pessoal (PII), query string ou payload sensível é armazenado (LGPD).
    /// </summary>
    [HttpPost("frontend")]
    [AllowAnonymous]
    public IActionResult IngestFrontendEvent([FromBody] FrontendTelemetryEvent? evt)
    {
        if (evt is null || string.IsNullOrWhiteSpace(evt.Kind))
            return BadRequest(new { message = "Evento de telemetria inválido." });

        var route = SanitizeRoute(evt.Route);

        switch (evt.Kind.Trim().ToLowerInvariant())
        {
            case "page_view":
                _metrics.RecordFrontendPageView(route);
                break;

            case "web_vital":
                if (string.IsNullOrWhiteSpace(evt.MetricName) ||
                    !AllowedWebVitals.Contains(evt.MetricName) ||
                    evt.Value is null ||
                    double.IsNaN(evt.Value.Value) ||
                    double.IsInfinity(evt.Value.Value) ||
                    evt.Value.Value < 0 ||
                    evt.Value.Value > 120_000)
                {
                    return BadRequest(new { message = "Métrica Web Vital inválida." });
                }

                _metrics.RecordFrontendWebVital(evt.MetricName.ToUpperInvariant(), route, evt.Value.Value);
                break;

            case "error":
                var errorType = !string.IsNullOrWhiteSpace(evt.ErrorType) && AllowedErrorTypes.Contains(evt.ErrorType)
                    ? evt.ErrorType.ToLowerInvariant()
                    : "runtime_error";

                _metrics.RecordFrontendError(errorType, route);
                _logger.LogWarning(
                    "Erro de front-end reportado: Type={ErrorType} Route={Route}",
                    errorType,
                    route);
                break;

            default:
                return BadRequest(new { message = "Tipo de evento de telemetria não suportado." });
        }

        return Accepted();
    }

    /// <summary>
    /// Normaliza rotas para evitar alta cardinalidade no Prometheus e vazamento de IDs/tokens.
    /// </summary>
    private static string SanitizeRoute(string? rawRoute)
    {
        if (string.IsNullOrWhiteSpace(rawRoute))
            return "/";

        var path = rawRoute.Split('?', '#')[0].Trim();
        if (!path.StartsWith('/'))
            path = "/" + path;

        // Substitui UUIDs e números longos por :id para manter cardinalidade controlada
        path = GuidSegmentRegex().Replace(path, "/:id");
        path = NumericSegmentRegex().Replace(path, "/:id");

        return path.Length > 64 ? path[..64] : path;
    }

    [GeneratedRegex(@"/[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}", RegexOptions.Compiled)]
    private static partial Regex GuidSegmentRegex();

    [GeneratedRegex(@"/\d{2,}", RegexOptions.Compiled)]
    private static partial Regex NumericSegmentRegex();
}
