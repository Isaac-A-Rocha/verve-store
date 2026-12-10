using System.Diagnostics.Metrics;

namespace VerveStore.Application.Observability;

/// <summary>
/// Implementação das métricas customizadas da Verve Store usando System.Diagnostics.Metrics (.NET 9),
/// coletadas automaticamente pelo OpenTelemetry e exibidas no Grafana via Prometheus.
/// </summary>
public sealed class VerveMetrics : IVerveMetrics, IDisposable
{
    public const string MeterName = "VerveStore.Business";

    private readonly Meter _meter;
    private readonly Counter<long> _authLoginCounter;
    private readonly Counter<long> _authRegisterCounter;
    private readonly Counter<long> _authTokenRefreshCounter;
    private readonly Counter<long> _authPasswordResetCounter;
    private readonly Counter<long> _authLogoutCounter;
    private readonly Counter<long> _appExceptionsCounter;
    private readonly Counter<long> _frontendPageViewsCounter;
    private readonly Counter<long> _frontendErrorsCounter;
    private readonly Histogram<double> _frontendWebVitalHistogram;
    private readonly Counter<long> _cartItemsAddedCounter;
    private readonly Counter<long> _ordersCreatedCounter;
    private readonly Counter<double> _ordersRevenueCounter;

    public VerveMetrics()
    {
        _meter = new Meter(MeterName, "1.0.0");

        _authLoginCounter = _meter.CreateCounter<long>(
            "verve.auth.login",
            description: "Total de tentativas de login por resultado e método.");

        _authRegisterCounter = _meter.CreateCounter<long>(
            "verve.auth.register",
            description: "Total de tentativas de cadastro por resultado.");

        _authTokenRefreshCounter = _meter.CreateCounter<long>(
            "verve.auth.token_refresh",
            description: "Total de renovações de refresh token.");

        _authPasswordResetCounter = _meter.CreateCounter<long>(
            "verve.auth.password_reset",
            description: "Total de solicitações e conclusões de redefinição de senha.");

        _authLogoutCounter = _meter.CreateCounter<long>(
            "verve.auth.logout",
            description: "Total de logouts realizados.");

        _appExceptionsCounter = _meter.CreateCounter<long>(
            "verve.api.app_exceptions",
            description: "Total de exceções tratadas pela API por código HTTP e rota.");

        _frontendPageViewsCounter = _meter.CreateCounter<long>(
            "verve.frontend.page_views",
            description: "Visualizações de página reportadas pelo front-end React.");

        _frontendErrorsCounter = _meter.CreateCounter<long>(
            "verve.frontend.errors",
            description: "Erros de execução capturados no navegador do cliente.");

        _frontendWebVitalHistogram = _meter.CreateHistogram<double>(
            "verve.frontend.web_vital",
            description: "Medições de Core Web Vitals no front-end (em ms, ou x1000 para CLS).");

        _cartItemsAddedCounter = _meter.CreateCounter<long>(
            "verve.cart.items_added",
            description: "Itens adicionados ao carrinho por categoria esportiva.");

        _ordersCreatedCounter = _meter.CreateCounter<long>(
            "verve.orders.created",
            description: "Pedidos criados por método de pagamento.");

        _ordersRevenueCounter = _meter.CreateCounter<double>(
            "verve.orders.revenue_brl",
            description: "Receita acumulada dos pedidos criados em BRL.");
    }

    public void RecordLogin(bool success, string method) =>
        _authLoginCounter.Add(1,
            new KeyValuePair<string, object?>("result", success ? "success" : "failure"),
            new KeyValuePair<string, object?>("method", method));

    public void RecordRegister(string result) =>
        _authRegisterCounter.Add(1,
            new KeyValuePair<string, object?>("result", result));

    public void RecordTokenRefresh(bool success) =>
        _authTokenRefreshCounter.Add(1,
            new KeyValuePair<string, object?>("result", success ? "success" : "failure"));

    public void RecordPasswordReset(string stage) =>
        _authPasswordResetCounter.Add(1,
            new KeyValuePair<string, object?>("stage", stage));

    public void RecordLogout() =>
        _authLogoutCounter.Add(1);

    public void RecordAppException(int statusCode, string route) =>
        _appExceptionsCounter.Add(1,
            new KeyValuePair<string, object?>("status_code", statusCode.ToString()),
            new KeyValuePair<string, object?>("route", route));

    public void RecordFrontendPageView(string route) =>
        _frontendPageViewsCounter.Add(1,
            new KeyValuePair<string, object?>("route", route));

    public void RecordFrontendError(string errorType, string route) =>
        _frontendErrorsCounter.Add(1,
            new KeyValuePair<string, object?>("type", errorType),
            new KeyValuePair<string, object?>("route", route));

    public void RecordFrontendWebVital(string metricName, string route, double valueMs) =>
        _frontendWebVitalHistogram.Record(valueMs,
            new KeyValuePair<string, object?>("metric", metricName),
            new KeyValuePair<string, object?>("route", route));

    public void RecordCartItemAdded(string category) =>
        _cartItemsAddedCounter.Add(1,
            new KeyValuePair<string, object?>("category", category));

    public void RecordOrderCreated(string paymentMethod, decimal amountBrl)
    {
        _ordersCreatedCounter.Add(1,
            new KeyValuePair<string, object?>("payment_method", paymentMethod));
        _ordersRevenueCounter.Add((double)amountBrl,
            new KeyValuePair<string, object?>("payment_method", paymentMethod));
    }

    public void Dispose() => _meter.Dispose();
}
