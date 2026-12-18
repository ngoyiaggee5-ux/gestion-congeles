import { useState } from "react";
import { Alert, Button, Table } from "react-bootstrap";
import PageHeader from "../../components/PageHeader";
import { useConfirmDialog } from "../../components/ConfirmDialog";
import { useApp } from "../../data/AppContext";
import { PERMISSIONS } from "../../utils/permissions";
import { apiErrorMessage } from "../../utils/apiSync";

export default function HistoriqueStock() {
  const {
    data,
    getProduct,
    formatDate,
    formatMoney,
    deleteStockMovement,
    deleteAllStockMovements,
    can,
  } = useApp();
  const { askConfirm, ConfirmDialog } = useConfirmDialog();
  const [purging, setPurging] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const canDelete = can(PERMISSIONS.stockDelete);
  const count = data.stockMovements.length;

  const handleDeleteOne = (m) => {
    setError("");
    setSuccess("");
    askConfirm({
      title: "Supprimer ce mouvement",
      message: `Supprimer cette ligne de l'historique (${m.type} — ${
        getProduct(m.product_id)?.name || "produit"
      }) ?`,
      detail:
        "Seule la ligne d'historique est supprimée : le stock actuel des produits ne change pas.",
      confirmLabel: "Oui, supprimer",
      onConfirm: async () => {
        try {
          await deleteStockMovement(m.id);
          setSuccess("Mouvement supprimé de l'historique.");
        } catch (err) {
          setError(apiErrorMessage(err, "Impossible de supprimer ce mouvement."));
        }
      },
    });
  };

  const handleDeleteAll = () => {
    setError("");
    setSuccess("");
    askConfirm({
      title: "Supprimer tout l'historique stock",
      message: `Voulez-vous supprimer les ${count} mouvement(s) de l'historique ?`,
      detail:
        "Action définitive. Le stock actuel des produits ne change pas, seul le journal est vidé.",
      confirmLabel: "Oui, supprimer tout",
      onConfirm: async () => {
        setPurging(true);
        try {
          const result = await deleteAllStockMovements();
          setSuccess(result?.message || "Historique stock vidé.");
        } catch (err) {
          setError(apiErrorMessage(err, "Impossible de vider l'historique."));
        } finally {
          setPurging(false);
        }
      },
    });
  };

  return (
    <>
      <PageHeader
        title="Historique stock"
        subtitle="Journal des entrées et sorties."
        actions={
          canDelete && count > 0 ? (
            <Button variant="outline-danger" disabled={purging} onClick={handleDeleteAll}>
              <i aria-hidden="true" className="bi bi-trash3 me-2" />
              {purging ? "Suppression…" : "Supprimer tout l'historique"}
            </Button>
          ) : null
        }
      />

      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      <div className="panel">
        <Table responsive hover>
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Produit</th>
              <th>Qté</th>
              <th>Référence</th>
              <th>Coût</th>
              <th>Note</th>
              {canDelete && <th></th>}
            </tr>
          </thead>
          <tbody>
            {data.stockMovements.map((m) => {
              const product = getProduct(m.product_id);
              return (
                <tr key={m.id}>
                  <td>{formatDate(m.created_at)}</td>
                  <td className="text-capitalize">{m.type}</td>
                  <td>{product?.name || "—"}</td>
                  <td>{m.quantity}</td>
                  <td>{m.reference}</td>
                  <td>
                    {m.unit_cost ? formatMoney(m.unit_cost * m.quantity) : "—"}
                  </td>
                  <td>{m.note || "—"}</td>
                  {canDelete && (
                    <td className="text-end">
                      <Button
                        size="sm"
                        variant="outline-danger"
                        disabled={purging}
                        onClick={() => handleDeleteOne(m)}
                      >
                        Supprimer
                      </Button>
                    </td>
                  )}
                </tr>
              );
            })}
            {!count && (
              <tr>
                <td colSpan={canDelete ? 8 : 7} className="empty-state">
                  Aucun mouvement enregistré.
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      </div>

      <ConfirmDialog />
    </>
  );
}
