import { useEffect, useState } from "react";
import { Alert, Button, Col, Form, Nav, Row, Tab } from "react-bootstrap";
import PageHeader from "../components/PageHeader";
import { useApp } from "../data/AppContext";
import { formatCdfAsUsd, PALETTE_META, PALETTE_OPTIONS } from "../utils/settings";

export default function Parametres() {
  const { data, updateSettings } = useApp();
  const [draft, setDraft] = useState(data.settings);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setDraft(data.settings);
  }, [data.settings]);

  const onChange = (field, value) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const selectCurrency = async (currency) => {
    setDraft((prev) => ({ ...prev, currency }));
    await updateSettings({ currency });
    setSaved(true);
  };

  const selectTheme = async (theme) => {
    setDraft((prev) => ({ ...prev, theme }));
    await updateSettings({ theme });
    setSaved(true);
  };

  const selectPalette = async (palette) => {
    setDraft((prev) => ({ ...prev, palette }));
    await updateSettings({ palette });
    setSaved(true);
  };

  const selectFont = async (font) => {
    setDraft((prev) => ({ ...prev, font }));
    await updateSettings({ font });
    setSaved(true);
  };

  const save = async () => {
    await updateSettings({
      font: draft.font,
      currency: draft.currency,
      usdRate: Number(draft.usdRate) || 2800,
    });
    setSaved(true);
  };

  const previewRate = Number(draft.usdRate) || 2800;

  return (
    <>
      <PageHeader
        title="Paramètres"
        subtitle="Personnalisez l’apparence et la devise."
        actions={
          <Button className="btn-vf btn-modern" onClick={save}>
            <i aria-hidden="true" className="bi bi-check2-circle me-2" />
            Enregistrer
          </Button>
        }
      />

      {saved && <Alert variant="success">Paramètres enregistrés.</Alert>}

      <div className="panel">
        <Tab.Container defaultActiveKey="theme">
          <Nav variant="tabs" className="mb-4 settings-tabs">
            <Nav.Item>
              <Nav.Link eventKey="theme">
                <i aria-hidden="true" className="bi bi-palette2 me-1" />
                Thème
              </Nav.Link>
            </Nav.Item>
            <Nav.Item>
              <Nav.Link eventKey="police">
                <i aria-hidden="true" className="bi bi-fonts me-1" />
                Police
              </Nav.Link>
            </Nav.Item>
            <Nav.Item>
              <Nav.Link eventKey="devise">
                <i aria-hidden="true" className="bi bi-currency-exchange me-1" />
                Devise
              </Nav.Link>
            </Nav.Item>
          </Nav>

          <Tab.Content>
            <Tab.Pane eventKey="theme">
              <p className="text-muted mb-3">
                Un seul thème pour tout le magasin : enregistré sur le serveur.
                Quand quelqu’un le change, les autres postes le reçoivent
                automatiquement (connexion et synchronisation).
              </p>

              <h3 className="settings-section-title">Mode</h3>
              <Row className="g-3 mb-4">
                {[
                  { id: "light", label: "Clair", icon: "bi-sun" },
                  { id: "dark", label: "Sombre", icon: "bi-moon" },
                ].map((theme) => (
                  <Col xs={6} key={theme.id}>
                    <button
                      type="button"
                      className={`theme-choice ${draft.theme === theme.id ? "active" : ""}`}
                      onClick={() => selectTheme(theme.id)}
                    >
                      <i aria-hidden="true" className={`bi ${theme.icon} me-2`} />
                      {theme.label}
                    </button>
                  </Col>
                ))}
              </Row>

              <h3 className="settings-section-title">Couleurs</h3>
              <Row className="g-3">
                {PALETTE_OPTIONS.map((id) => {
                  const meta = PALETTE_META[id];
                  const active = (draft.palette || "forest") === id;
                  return (
                    <Col xs={12} sm={6} lg={4} key={id}>
                      <button
                        type="button"
                        className={`palette-choice ${active ? "active" : ""}`}
                        onClick={() => selectPalette(id)}
                        aria-pressed={active}
                      >
                        <span className="palette-swatches" aria-hidden="true">
                          {meta.swatches.map((color) => (
                            <span
                              key={color}
                              className="palette-swatch"
                              style={{ background: color }}
                            />
                          ))}
                        </span>
                        <span className="palette-choice-text">
                          <strong>{meta.label}</strong>
                          <small>{meta.description}</small>
                        </span>
                      </button>
                    </Col>
                  );
                })}
              </Row>
            </Tab.Pane>

            <Tab.Pane eventKey="police">
              <Row className="g-3">
                <Col md={6}>
                  <Form.Group controlId="parametres-1">
                    <Form.Label>Police de l’interface</Form.Label>
                    <Form.Select
                      value={draft.font}
                      onChange={(e) => selectFont(e.target.value)}
                    >
                      <option value="dm-sans">Moderne (Sora + Hanken Grotesk)</option>
                      <option value="outfit">Sora (géométrique)</option>
                      <option value="system">Système (neutre)</option>
                      <option value="serif">Serif (classique)</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <div className="settings-preview" data-font-preview={draft.font}>
                    <div className="settings-preview-title">Aperçu</div>
                    <h4>MBALA KWA SELEMANI</h4>
                    <p>Gestion de congelé — ventes, stock et facturation.</p>
                  </div>
                </Col>
              </Row>
            </Tab.Pane>

            <Tab.Pane eventKey="devise">
              <Row className="g-3">
                <Col md={4}>
                  <Form.Group controlId="parametres-2">
                    <Form.Label>Devise d’affichage</Form.Label>
                    <Form.Select
                      value={draft.currency}
                      onChange={(e) => selectCurrency(e.target.value)}
                    >
                      <option value="CDF">CDF — Franc congolais</option>
                      <option value="USD">USD — Dollar américain</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group controlId="parametres-3">
                    <Form.Label>Taux de change (1 USD = … CDF)</Form.Label>
                    <Form.Control
                      type="number"
                      min="1"
                      step="1"
                      value={draft.usdRate}
                      onChange={(e) => onChange("usdRate", e.target.value)}
                    />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <div className="settings-preview">
                    <div className="settings-preview-title">Conversion</div>
                    <div>28 000 FC → {formatCdfAsUsd(28000, { usdRate: previewRate })}</div>
                    <div className="text-muted small mt-1">
                      Taux actuel : 1 USD = {previewRate.toLocaleString("fr-FR")} CDF
                    </div>
                    <div className="text-muted small">
                      Les prix sont stockés en CDF. L’USD est calculé via le taux.
                    </div>
                  </div>
                </Col>
              </Row>
            </Tab.Pane>
          </Tab.Content>
        </Tab.Container>
      </div>
    </>
  );
}
