namespace VerveStore.Application.Observability;

/// <summary>
/// Contrato de métricas de negócio e aplicação da Verve Store.
/// Todas as tags registradas são agregadas e livres de dados pessoais (LGPD).
/// </summary>
public interface IVerveMetrics
{
    void RecordLogin(bool success, string method);
    void RecordRegister(string result);
    void RecordTokenRefresh(bool success);
    void RecordPasswordReset(string stage);
    void RecordLogout();
    void RecordAppException(int statusCode, string route);

    // Front-end (RUM / Web Vitals)
    void RecordFrontendPageView(string route);
    void RecordFrontendError(string errorType, string route);
    void RecordFrontendWebVital(string metricName, string route, double valueMs);

    // E-commerce (pronto para Sprints 1 e 2)
    void RecordCartItemAdded(string category);
    void RecordOrderCreated(string paymentMethod, decimal amountBrl);
}
