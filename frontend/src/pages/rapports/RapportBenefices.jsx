import { useMemo } from "react";
import { Table } from "react-bootstrap";
import PageHeader from "../../components/PageHeader";
import ReportPeriodFilter from "../../components/ReportPeriodFilter";
import ReportPrintHeader from "../../components/ReportPrintHeader";
import ReportAdvice from "../../components/ReportAdvice";
import { useApp } from "../../data/AppContext";
import { getProfitReportAdvice } from "../../utils/reportAdvice";
import { filterByPeriod } from "../../utils/reportPeriod";
import { useReportPeriod } from "../../hooks/useReportPeriod";

function lineCost(item, getProduct) {
  const snapshot = Number(item.unit_cost) || 0;
  if (snapshot > 0) return snapshot * (Number(item.quantity) || 0);
  const product = getProduct(item.product_id);
  const fallback = Number(product?.cost_price) || 0;
  return fallback * (Number(item.quantity) || 0);
}

export default function RapportBenefices() {
  const { data, formatMoney, getProduct, formatDate } = useApp();
  const periodState = useReportPeriod();

  const filteredSales = filterByPeriod(
    data.sales,
    "created_at",
    periodState.range
  );

  const rows = useMemo(
    () =>
      filteredSales.map((sale) => {
        const cost = (sale.items || []).reduce(
          (sum, item) => sum + lineCost(item, getProduct),
          0
        );
        const profit = sale.total - cost;
        return {
          sale,
          cost,
          profit,
          margin: sale.total ? (profit / sale.total) * 100 : 0,
        };
      }),
    [filteredSales, getProduct]
  );

  const totalSales = rows.reduce((s, r) => s + r.sale.total, 0);
  const totalCost = rows.reduce((s, r) => s + r.cost, 0);
  const totalProfit = totalSales - totalCost;
  const missingCost = rows.some(
    (r) => (r.sale.items || []).some((item) => {
      const snap = Number(item.unit_cost) || 0;
      const product = getProduct(item.product_id);
      return snap <= 0 && !(Number(product?.cost_price) > 0);
    })
  );

  const advice = getProfitReportAdvice({
    rows,
    totalSales,
    totalProfit,
    formatMoney,
  });

  return (
    <>
      <PageHeader
        title="Bénéfices"
        subtitle="Basé sur le coût d'achat saisi (produit / entrées de stock)."
        badge="Coût réel"
      />

      <ReportPeriodFilter
        {...periodState}
        onPeriodChange={periodState.setPeriod}
        onReferenceDateChange={periodState.setReferenceDate}
        onCustomEndDateChange={periodState.setCustomEndDate}
        periodLabel={periodState.periodLabel}
        onPrint={() => window.print()}
        resultCount={rows.length}
      />

      <div className="report-print-area">
        <ReportPrintHeader
          title="Bénéfices"
          periodLabel={periodState.periodLabel}
          subtitle={`Bénéfice : ${formatMoney(totalProfit)} (coût d'achat réel)`}
        />

        {missingCost && (
          <div className="alert alert-warning report-estimate-banner no-print mb-3">
            <i aria-hidden="true" className="bi bi-exclamation-triangle me-2" />
            Certains produits n&apos;ont pas encore de coût d&apos;achat : saisissez-le
            dans Prix / Entrées de stock pour des marges exactes.
          </div>
        )}

        <div className="stat-grid mb-4 report-print-stats">
          <div className="stat-card stat-card-ice">
            <div className="stat-label">Chiffre d&apos;affaires</div>
            <div className="stat-value stat-value-sm">{formatMoney(totalSales)}</div>
          </div>
          <div className="stat-card stat-card-amber">
            <div className="stat-label">Coût d&apos;achat</div>
            <div className="stat-value stat-value-sm">{formatMoney(totalCost)}</div>
          </div>
          <div className="stat-card stat-card-green">
            <div className="stat-label">Bénéfice</div>
            <div className="stat-value stat-value-sm">{formatMoney(totalProfit)}</div>
          </div>
          <div className="stat-card stat-card-purple">
            <div className="stat-label">Marge</div>
            <div className="stat-value">
              {totalSales ? Math.round((totalProfit / totalSales) * 100) : 0}%
            </div>
          </div>
        </div>

        <ReportAdvice items={advice} />

        <div className="panel">
          <h3 className="panel-title">Détail par vente</h3>
          {rows.length === 0 ? (
            <div className="empty-state">
              Aucune vente pour la période sélectionnée.
            </div>
          ) : (
            <Table responsive hover>
              <thead>
                <tr>
                  <th>Vente</th>
                  <th>Vendeur</th>
                  <th>CA</th>
                  <th>Coût</th>
                  <th>Bénéfice</th>
                  <th>Marge</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ sale, cost, profit, margin }) => (
                  <tr key={sale.id}>
                    <td>{sale.number}</td>
                    <td>{sale.user_name || "—"}</td>
                    <td>{formatMoney(sale.total)}</td>
                    <td>{formatMoney(cost)}</td>
                    <td>{formatMoney(profit)}</td>
                    <td>{margin.toFixed(1)}%</td>
                    <td>{formatDate(sale.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </div>
      </div>
    </>
  );
}
