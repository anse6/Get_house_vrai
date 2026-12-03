import { useCallback, useEffect, useState } from "react";
import {
  App,
  Card,
  Flex,
  Statistic,
  Steps,
  Typography,
  Alert,
  Button,
  Checkbox,
  Col,
  DatePicker,
  Descriptions,
  Drawer,
  Dropdown,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Radio,
  Row,
  Select,
  Skeleton,
  Space,
  Table,
  Tabs,
  Tag,
  Tooltip,
} from "antd";
import {
  CheckOutlined,
  CloseCircleOutlined,
  CreditCardOutlined,
  DeleteOutlined,
  DownloadOutlined,
  EditOutlined,
  FilePdfOutlined,
  LoginOutlined,
  LogoutOutlined,
  MoreOutlined,
  PlusOutlined,
  PrinterOutlined,
  RollbackOutlined,
  StopOutlined,
  UserOutlined,
  WhatsAppOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { api } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { useAction } from "../utils/hooks";
import {
  CHARGE_CATS,
  METHODS,
  SOURCES,
  date,
  datetime,
  money,
  options,
} from "../utils/format";
import { Money, Ref } from "./ui";
import StatusTag from "./StatusTag";
import AvatarWithPopover from "./AvatarWithPopover";
import { askPrintReceipt, openReceipt } from "../pages/ReceiptPrint";
import { T } from '../i18n'

const methodOptions = options(METHODS).filter((o) => o.value !== "non_precise");

function PaymentFields({ max, required }) {
  return (
    <Row gutter={12}>
      <Col span={24} md={8}>
        <Form.Item
          name="amount"
          label={T("Montant")}
          rules={
            required
              ? [{ required: true, message: T("Montant obligatoire") }]
              : undefined
          }
          extra={max ? T("Solde : {0}", [money(max)]) : undefined}
        >
          <InputNumber
            min={0}
            max={max}
            step={5000}
            style={{ width: "100%" }}
          />
        </Form.Item>
      </Col>
      <Col span={24} md={8}>
        <Form.Item
          name="method"
          label={T("Mode de paiement")}
          initialValue="especes"
        >
          <Select options={methodOptions} />
        </Form.Item>
      </Col>
      <Col span={24} md={8}>
        <Form.Item name="transaction_reference" label={T("Réf. transaction")}>
          <Input placeholder={T("Optionnel")} />
        </Form.Item>
      </Col>
    </Row>
  );
}

// Paiement à la confirmation : totalité (par défaut) / avance / plus tard
function ConfirmPayment({ r, form }) {
  const mode = Form.useWatch("pay_mode", form) || (r.balance > 0 ? "full" : "none");
  const amount = Form.useWatch("amount", form) || 0;
  return (
    <>
      <Alert
        type="info"
        showIcon
        style={{ marginBottom: 14 }}
        title={`${r.client_name} · ${r.accommodation_name}`}
        description={T("Total du séjour : {0} — déjà payé : {1} — reste : {2}", [money(r.total_amount), money(r.amount_paid), money(r.balance)])}
      />
      <Form.Item name="pay_mode" label={T("Le client paie")}>
        <Radio.Group
          optionType="button"
          buttonStyle="solid"
          options={[
            { value: "full", label: T("La totalité"), disabled: r.balance <= 0 },
            { value: "partial", label: T("Une avance"), disabled: r.balance <= 0 },
            { value: "none", label: T("Plus tard") },
          ]}
        />
      </Form.Item>
      {mode !== "none" && (
        <Row gutter={12}>
          <Col span={24} md={8}>
            {mode === "full" ? (
              <Form.Item label={T("Montant encaissé")}>
                <div className="bo-pay-full">{money(r.balance)}</div>
              </Form.Item>
            ) : (
              <Form.Item
                name="amount"
                label={T("Montant de l’avance")}
                rules={[
                  { required: true, message: T("Montant obligatoire") },
                  {
                    validator: (_, v) =>
                      !v || v < r.balance
                        ? Promise.resolve()
                        : Promise.reject(new Error(T("Choisissez « La totalité »"))),
                  },
                ]}
                extra={T("Reste après avance : {0}", [money(Math.max(r.balance - amount, 0))])}
              >
                <InputNumber min={1} step={5000} style={{ width: "100%" }} />
              </Form.Item>
            )}
          </Col>
          <Col span={24} md={8}>
            <Form.Item name="method" label={T("Mode de paiement")}>
              <Select options={methodOptions} />
            </Form.Item>
          </Col>
          <Col span={24} md={8}>
            <Form.Item name="transaction_reference" label={T("Réf. transaction")}>
              <Input placeholder={T("Optionnel")} />
            </Form.Item>
          </Col>
        </Row>
      )}
    </>
  );
}

const payload = (v) =>
  v.amount > 0
    ? {
        amount: v.amount,
        method: v.method,
        transaction_reference: v.transaction_reference,
      }
    : undefined;

export default function ReservationDrawer({ id, onClose, onChanged }) {
  const { isGerant, canEdit } = useAuth();
  const { modal: appModal } = App.useApp();
  const [r, setR] = useState(null);
  const [modal, setModal] = useState(null);
  const [accs, setAccs] = useState([]);
  const [form] = Form.useForm();
  const [run, busy] = useAction();

  const load = useCallback(() => {
    if (!id) return;
    api
      .get(`/reservations/${id}`)
      .then(setR)
      .catch(() => setR(null));
  }, [id]);

  useEffect(() => {
    setR(null);
    load();
  }, [load]);

  const done = (res) => {
    setModal(null);
    form.resetFields();
    if (res?.data?.reference || res?.data?.reservation) load();
    else load();
    onChanged?.();
  };

  const act = (fn, opts) => run(fn, opts).then(done);
  const openModal = (name, values = {}) => {
    form.resetFields();
    form.setFieldsValue(values);
    setModal(name);
    if (name === "edit" && !accs.length)
      api
        .list("/accommodations", { per_page: 200, is_active: true })
        .then((j) => setAccs(j.data));
  };

  if (!id) return null;
  const today = dayjs().format("YYYY-MM-DD");
  const s = r?.status;
  const active = ["en_attente", "confirmee", "en_cours"].includes(s);
  const canCheckIn =
    ["en_attente", "confirmee"].includes(s) && r.check_in <= today;
  const canNoShow =
    ["en_attente", "confirmee"].includes(s) && r.check_in < today;

  const submitModal = async () => {
    const v = await form.validateFields();
    const base = `/reservations/${r.id}`;
    switch (modal) {
      case "confirm": {
        // Confirmation à la réception : sans paiement, avec avance, ou paiement total + reçu
        const payment =
          v.pay_mode === "full"
            ? { full: true, method: v.method, transaction_reference: v.transaction_reference }
            : v.pay_mode === "partial"
              ? { amount: v.amount, method: v.method, transaction_reference: v.transaction_reference }
              : undefined;
        const res = await run(() => api.post(`${base}/confirm`, { payment }));
        done(res);
        if (res?.data?.new_payment_id) askPrintReceipt(appModal, res.data, res.data.new_payment_id);
        return res;
      }
      case "pay": {
        const res = await run(() =>
          api.post(`${base}/payments`, {
            amount: v.amount,
            method: v.method,
            transaction_reference: v.transaction_reference,
            notes: v.notes,
          }),
        );
        done(res);
        if (res?.data?.payment) askPrintReceipt(appModal, res.data.reservation, res.data.payment.id);
        return res;
      }
      case "checkin":
        return act(() =>
          api.post(`${base}/check-in`, {
            id_type: v.id_type,
            id_number: v.id_number,
            id_issue_place: v.id_issue_place,
            id_expiry_date: v.id_expiry_date?.format("YYYY-MM-DD"),
            nationality: v.nationality,
            profession: v.profession,
            address: v.address,
            date_of_birth: v.date_of_birth?.format("YYYY-MM-DD"),
            payment: payload(v),
          }),
        );
      case "checkout":
        return act(() =>
          api.post(`${base}/check-out`, {
            payment: payload(v),
            force: v.force,
            caution_returned: v.caution_returned,
            early_departure_recalculate: v.early,
          }),
        );
      case "cancel":
        return act(() => api.post(`${base}/cancel`, { reason: v.reason }));
      case "charge":
        return act(() => api.post(`${base}/charges`, v));
      case "refund":
        return act(() =>
          api.post(`/payments/${v.payment_id}/refund`, {
            amount: v.amount,
            reason: v.reason,
            method: v.method,
          }),
        );
      case "edit":
        return act(() =>
          api.put(base, {
            accommodation_id: v.accommodation_id,
            check_in: v.dates[0].format("YYYY-MM-DD"),
            check_out: v.dates[1].format("YYYY-MM-DD"),
            adults: v.adults,
            children: v.children,
            discount_amount: v.discount_amount,
            discount_reason: v.discount_reason,
            special_requests: v.special_requests,
            internal_notes: v.internal_notes,
            source: v.source,
          }),
        );
      default:
        return null;
    }
  };

  const invoice = (download) =>
    api.file(
      `/reservations/${r.id}/invoice`,
      { download },
      { open: !download, filename: `facture_${r.reference}.pdf` },
    );
  const waText =
    r &&
    encodeURIComponent(
      T(
        s === "confirmee"
          ? "Bonjour {0}, votre réservation {1} à St. Michael's GUEST HOME est confirmée : {2}, du {3} au {4} ({5} nuit(s)). Total : {6}, payé : {7}. À bientôt !"
          : "Bonjour {0}, votre réservation {1} à St. Michael's GUEST HOME est enregistrée : {2}, du {3} au {4} ({5} nuit(s)). Total : {6}, payé : {7}. À bientôt !",
        [r.client?.first_name, r.reference, r.accommodation_name, date(r.check_in), date(r.check_out), r.nights, money(r.total_amount), money(r.amount_paid)],
      ),
    );

  const moreItems = r
    ? [
        r.payments?.some((p) => !p.is_refund) && {
          key: "receipt",
          icon: <PrinterOutlined />,
          label: T("Imprimer le reçu (tous les paiements)"),
          onClick: () => openReceipt(r.id),
        },
        {
          key: "print",
          icon: <FilePdfOutlined />,
          label: T("Ouvrir la facture (PDF)"),
          onClick: () => invoice(false),
        },
        {
          key: "dl",
          icon: <DownloadOutlined />,
          label: T("Télécharger la facture (PDF)"),
          onClick: () => invoice(true),
        },
        r.client?.phone && {
          key: "wa",
          icon: <WhatsAppOutlined />,
          label: T("Envoyer la confirmation WhatsApp"),
          onClick: () =>
            window.open(
              `https://wa.me/${r.client.phone.replace(/\D/g, "")}?text=${waText}`,
              "_blank",
            ),
        },
        canNoShow && {
          key: "noshow",
          icon: <StopOutlined />,
          label: T("Marquer no-show"),
          onClick: () => act(() => api.post(`/reservations/${r.id}/no-show`)),
        },
        isGerant && !r.payments?.length && { type: "divider" },
        isGerant &&
          !r.payments?.length && {
            key: "delete",
            icon: <DeleteOutlined />,
            danger: true,
            label: T("Supprimer définitivement"),
            onClick: () =>
              Modal.confirm({
                title: T("Supprimer cette réservation ?"),
                content:
                  T("Action irréversible. Préférez l’annulation pour garder l’historique."),
                okButtonProps: { danger: true },
                okText: T("Supprimer"),
                onOk: () =>
                  run(() => api.del(`/reservations/${r.id}`)).then(() => {
                    onChanged?.();
                    onClose();
                  }),
              }),
          },
      ].filter(Boolean)
    : [];

  const paymentsCols = [
    {
      title: T("Reçu"),
      dataIndex: "receipt_number",
      render: (v, p) => (
        <>
          <Ref>{v}</Ref>
          {p.is_refund && (
            <Tag color="volcano" style={{ marginLeft: 6 }}>{T("Remb.")}</Tag>
          )}
        </>
      ),
    },
    { title: T("Date"), dataIndex: "paid_at", render: datetime },
    { title: T("Mode"), dataIndex: "method", render: (v) => METHODS[v] || v },
    { title: T("Par"), dataIndex: "received_by_name" },
    {
      title: T("Montant"),
      dataIndex: "amount",
      align: "right",
      render: (v) => <Money value={v} tone={v < 0 ? "bad" : undefined} />,
    },
    {
      key: "a",
      width: 110,
      render: (_, p) => (
        <Space size={0}>
          {!p.is_refund && (
            <Tooltip title={T("Imprimer le reçu")}>
              <Button
                size="small"
                type="text"
                icon={<PrinterOutlined />}
                onClick={() => openReceipt(r.id, p.id)}
              />
            </Tooltip>
          )}
          {isGerant && !p.is_refund && (
            <Tooltip title={T("Rembourser")}>
              <Button
                size="small"
                type="text"
                icon={<RollbackOutlined />}
                onClick={() =>
                  openModal("refund", {
                    payment_id: p.id,
                    amount: p.amount,
                    method: p.method,
                  })
                }
              />
            </Tooltip>
          )}
          {isGerant && (
            <Popconfirm
              title={T("Supprimer ce paiement (erreur de saisie) ?")}
              onConfirm={() => act(() => api.del(`/payments/${p.id}`))}
            >
              <Button
                size="small"
                type="text"
                danger
                icon={<DeleteOutlined />}
              />
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  const chargesCols = [
    {
      title: T("Service"),
      dataIndex: "category",
      render: (v, c) => (
        <>
          <Typography.Text strong>{CHARGE_CATS[v] || v}</Typography.Text>
          <br />
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {c.description}
          </Typography.Text>
        </>
      ),
    },
    { title: T("Qté"), dataIndex: "quantity", width: 60 },
    { title: "P.U.", dataIndex: "unit_price", render: (v) => money(v) },
    {
      title: T("Total"),
      dataIndex: "total",
      align: "right",
      render: (v) => <Money value={v} />,
    },
    isGerant && {
      key: "a",
      width: 50,
      render: (_, c) => (
        <Popconfirm
          title={T("Retirer ce service ?")}
          onConfirm={() =>
            act(() => api.del(`/reservations/${r.id}/charges/${c.id}`))
          }
        >
          <Button size="small" type="text" danger icon={<DeleteOutlined />} />
        </Popconfirm>
      ),
    },
  ].filter(Boolean);

  return (
    <>
      <Drawer
        open={!!id}
        onClose={onClose}
        size={720}
        title={r ? <Ref>{r.reference}</Ref> : T("Réservation")}
        destroyOnHidden
      >
        {!r ? (
          <Skeleton active paragraph={{ rows: 10 }} />
        ) : (
          <>
            <Flex justify="space-between" align="flex-start" gap={16} wrap>
              <Flex gap={14} align="center" style={{ minWidth: 0 }}>
                <AvatarWithPopover
                  name={r.client_name}
                  email={r.client?.email}
                  phone={r.client?.phone}
                  size={56}
                />
                <div style={{ minWidth: 0 }}>
                  <Typography.Title level={4} style={{ margin: 0 }}>
                    {r.client_name}{" "}
                    {r.client?.is_vip && <Tag color="gold">{T("VIP")}</Tag>}
                  </Typography.Title>
                  <Typography.Text type="secondary">
                    {r.accommodation_code} · {r.accommodation_name}
                  </Typography.Text>
                  <br />
                  <Typography.Text strong>
                    {dayjs(r.check_in).format("ddd D MMM")} →{" "}
                    {dayjs(r.check_out).format("ddd D MMM YYYY")} · {r.nights}{" "}{T("nuit")}{r.nights > 1 ? "s" : ""} · {r.adults}{" "}{T("adulte")}{r.adults > 1 ? "s" : ""}
                    {r.children
                      ? T(", {0} enfant{1}", [r.children, r.children > 1 ? "s" : ""])
                      : ""}
                  </Typography.Text>
                </div>
              </Flex>
              <Card
                size="small"
                style={{
                  background: r.balance > 0 ? "#fff5f5" : "#f0faf4",
                  borderColor: r.balance > 0 ? "#ffd6d6" : "#c7ecd6",
                  boxShadow: "none",
                }}
              >
                <Statistic
                  title={T("Reste à payer")}
                  value={r.balance}
                  groupSeparator=" "
                  precision={0}
                  suffix={T("FCFA")}
                  styles={{
                    content: {
                      fontWeight: 800,
                      color: r.balance > 0 ? "#c92a2a" : "#138a52",
                    },
                  }}
                />
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>{T("sur")}{" "}{money(r.total_amount)}
                </Typography.Text>
              </Card>
            </Flex>
            <Space size={6} wrap style={{ marginTop: 14 }}>
              <StatusTag kind="reservation" value={s} />
              <StatusTag kind="payment" value={r.payment_status} />
              <Tag variant="filled">{SOURCES[r.source] || r.source}</Tag>
            </Space>
            {["annulee", "no_show"].includes(s) ? null : (
              <Steps
                size="small"
                style={{ marginTop: 18 }}
                current={
                  { en_attente: 0, confirmee: 1, en_cours: 2, terminee: 3 }[s]
                }
                status={s === "terminee" ? "finish" : "process"}
                items={[
                  {
                    title: T("Reçue"),
                    description: datetime(r.created_at).slice(0, 10),
                  },
                  { title: T("Confirmée") },
                  {
                    title: T("En séjour"),
                    description: r.actual_check_in_at
                      ? datetime(r.actual_check_in_at).slice(0, 10)
                      : undefined,
                  },
                  {
                    title: T("Terminée"),
                    description: r.actual_check_out_at
                      ? datetime(r.actual_check_out_at).slice(0, 10)
                      : undefined,
                  },
                ]}
              />
            )}

            {!canEdit && (
              <Alert
                type="info"
                showIcon
                style={{ margin: "18px 0 6px" }}
                title={T("Mode consultation")}
                description={T("Le compte Admin voit toutes les réservations mais ne peut pas les modifier. Pour confirmer, encaisser, faire le check-in ou annuler, connectez-vous avec un compte Gérant ou Réceptionniste.")}
              />
            )}
            <Space wrap style={{ margin: "18px 0 6px", display: canEdit ? undefined : "none" }}>
              {s === "en_attente" && (
                <Button
                  type="primary"
                  icon={<CheckOutlined />}
                  loading={busy}
                  onClick={() =>
                    openModal("confirm", { pay_mode: r.balance > 0 ? "full" : "none", method: "especes" })
                  }
                >{T("Confirmer")}</Button>
              )}
              {canCheckIn && (
                <Button
                  type="primary"
                  icon={<LoginOutlined />}
                  style={{ background: "#138a52" }}
                  onClick={() =>
                    openModal("checkin", {
                      id_type: r.client?.id_type,
                      id_number: r.client?.id_number,
                      nationality: r.client?.nationality,
                      profession: r.client?.profession,
                      address: r.client?.address,
                      method: "especes",
                    })
                  }
                >{T("Check-in")}</Button>
              )}
              {s === "en_cours" && (
                <Button
                  type="primary"
                  icon={<LogoutOutlined />}
                  onClick={() =>
                    openModal("checkout", {
                      amount: r.balance,
                      method: "especes",
                      caution_returned: true,
                    })
                  }
                >{T("Check-out")}</Button>
              )}
              {r.balance > 0 && !["annulee", "no_show"].includes(s) && (
                <Button
                  icon={<CreditCardOutlined />}
                  onClick={() =>
                    openModal("pay", { amount: r.balance, method: "especes" })
                  }
                >{T("Encaisser")}</Button>
              )}
              {active && (
                <Button
                  icon={<PlusOutlined />}
                  onClick={() =>
                    openModal("charge", { quantity: 1, category: "restaurant" })
                  }
                >{T("Service")}</Button>
              )}
              {active && (
                <Button
                  icon={<EditOutlined />}
                  onClick={() =>
                    openModal("edit", {
                      accommodation_id: r.accommodation_id,
                      dates: [dayjs(r.check_in), dayjs(r.check_out)],
                      adults: r.adults,
                      children: r.children,
                      discount_amount: r.discount_amount,
                      discount_reason: r.discount_reason,
                      special_requests: r.special_requests,
                      internal_notes: r.internal_notes,
                      source: r.source,
                    })
                  }
                >{T("Modifier")}</Button>
              )}
              {["en_attente", "confirmee"].includes(s) && (
                <Button
                  danger
                  icon={<CloseCircleOutlined />}
                  onClick={() => openModal("cancel")}
                >{T("Annuler")}</Button>
              )}
              <Dropdown menu={{ items: moreItems }} trigger={["click"]}>
                <Button icon={<MoreOutlined />} />
              </Dropdown>
            </Space>

            {r.special_requests && (
              <Alert
                style={{ marginTop: 12 }}
                type="info"
                showIcon
                title={T("Demande du client")}
                description={r.special_requests}
              />
            )}
            {r.client?.is_blacklisted && (
              <Alert
                style={{ marginTop: 12 }}
                type="error"
                showIcon
                title={T("Client sur liste noire : {0}", [r.client.blacklist_reason || ""])}
              />
            )}

            <Tabs
              style={{ marginTop: 12 }}
              items={[
                {
                  key: "detail",
                  label: T("Détails"),
                  children: (
                    <Row gutter={[24, 24]}>
                      <Col xs={24} md={12}>
                        <Descriptions
                          title={T("Montants")}
                          size="small"
                          column={1}
                          bordered
                          items={[
                            {
                              key: "acc",
                              label: T("Hébergement ({0} × {1})", [r.nights, money(r.nightly_rate)]),
                              children: money(r.accommodation_amount),
                            },
                            r.extra_beds_amount > 0 && {
                              key: "beds",
                              label: T("Lits supplémentaires"),
                              children: money(r.extra_beds_amount),
                            },
                            r.charges_amount > 0 && {
                              key: "ch",
                              label: T("Services annexes"),
                              children: money(r.charges_amount),
                            },
                            r.discount_amount > 0 && {
                              key: "disc",
                              label: T("Remise {0}", [r.discount_reason ? `(${r.discount_reason})` : ""]),
                              children: `− ${money(r.discount_amount)}`,
                            },
                            r.tax_amount > 0 && {
                              key: "tva",
                              label: T("dont TVA"),
                              children: money(r.tax_amount),
                            },
                            r.tourist_tax_amount > 0 && {
                              key: "ts",
                              label: T("Taxe de séjour"),
                              children: money(r.tourist_tax_amount),
                            },
                            {
                              key: "total",
                              label: <b>{T("Total")}</b>,
                              children: <Money value={r.total_amount} />,
                            },
                            {
                              key: "paid",
                              label: T("Déjà payé"),
                              children: (
                                <Money value={r.amount_paid} tone="good" />
                              ),
                            },
                            r.caution_amount > 0 && {
                              key: "caution",
                              label: T("Caution {0}", [r.caution_returned ? "(restituée)" : ""]),
                              children: money(r.caution_amount),
                            },
                          ].filter(Boolean)}
                        />
                      </Col>
                      <Col xs={24} md={12}>
                        <Descriptions
                          title={
                            <>
                              <UserOutlined />{" "}{T("Client")}</>
                          }
                          size="small"
                          column={1}
                          colon={false}
                          styles={{ label: { color: "#6b6880", width: 110 } }}
                        >
                          <Descriptions.Item label={T("Téléphone")}>
                            <a href={`tel:${r.client?.phone}`}>
                              {r.client?.phone}
                            </a>
                          </Descriptions.Item>
                          <Descriptions.Item label="E-mail">
                            {r.client?.email || "—"}
                          </Descriptions.Item>
                          <Descriptions.Item label={T("Nationalité")}>
                            {r.client?.nationality || "—"}
                          </Descriptions.Item>
                          <Descriptions.Item label={T("Pièce")}>
                            {r.client?.id_type
                              ? `${r.client.id_type} ${r.client.id_number || ""}`
                              : "—"}
                          </Descriptions.Item>
                        </Descriptions>
                        <Descriptions
                          title={T("Suivi")}
                          style={{ marginTop: 16 }}
                          size="small"
                          column={1}
                          colon={false}
                          styles={{ label: { color: "#6b6880", width: 110 } }}
                        >
                          <Descriptions.Item label={T("Créée")}>
                            {datetime(r.created_at)}{" "}
                            {r.created_by_name
                              ? T("par {0}", [r.created_by_name])
                              : T("(en ligne)")}
                          </Descriptions.Item>
                          {r.actual_check_in_at && (
                            <Descriptions.Item label={T("Arrivée")}>
                              {datetime(r.actual_check_in_at)}
                            </Descriptions.Item>
                          )}
                          {r.actual_check_out_at && (
                            <Descriptions.Item label={T("Départ")}>
                              {datetime(r.actual_check_out_at)}
                            </Descriptions.Item>
                          )}
                          {r.expected_arrival_time && (
                            <Descriptions.Item label={T("Heure prévue")}>
                              {r.expected_arrival_time}
                            </Descriptions.Item>
                          )}
                          {r.invoice_number && (
                            <Descriptions.Item label={T("Facture")}>
                              {r.invoice_number}
                            </Descriptions.Item>
                          )}
                          {r.cancellation_reason && (
                            <Descriptions.Item label={T("Annulation")}>
                              {r.cancellation_reason}
                            </Descriptions.Item>
                          )}
                          {r.internal_notes && (
                            <Descriptions.Item label={T("Note interne")}>
                              {r.internal_notes}
                            </Descriptions.Item>
                          )}
                        </Descriptions>
                      </Col>
                    </Row>
                  ),
                },
                {
                  key: "payments",
                  label: T("Paiements ({0})", [r.payments?.length || 0]),
                  children: (
                    <Table
                      childrenColumnName="__rows"
                      size="small"
                      rowKey="id"
                      columns={paymentsCols}
                      dataSource={r.payments}
                      pagination={false}
                      locale={{ emptyText: T("Aucun paiement") }}
                    />
                  ),
                },
                {
                  key: "charges",
                  label: T("Services ({0})", [r.charges?.length || 0]),
                  children: (
                    <Table
                      childrenColumnName="__rows"
                      size="small"
                      rowKey="id"
                      columns={chargesCols}
                      dataSource={r.charges}
                      pagination={false}
                      locale={{ emptyText: T("Aucun service ajouté") }}
                    />
                  ),
                },
              ]}
            />
          </>
        )}
      </Drawer>

      <Modal
        open={!!modal}
        onCancel={() => setModal(null)}
        onOk={submitModal}
        confirmLoading={busy}
        width={modal === "checkin" || modal === "edit" ? 680 : 560}
        forceRender
        zIndex={1100}
        okText={
          {
            confirm: T("Confirmer la réservation"),
            pay: T("Encaisser"),
            checkin: T("Valider l’arrivée"),
            checkout: T("Valider le départ"),
            cancel: T("Annuler la réservation"),
            charge: T("Ajouter"),
            refund: T("Rembourser"),
            edit: T("Enregistrer"),
          }[modal]
        }
        okButtonProps={{ danger: modal === "cancel" || modal === "refund" }}
        cancelText={T("Fermer")}
        title={
          {
            confirm: T("Confirmer la réservation"),
            pay: T("Encaisser un paiement"),
            checkin: T("Check-in · fiche de police"),
            checkout: T("Check-out"),
            cancel: T("Annuler la réservation"),
            charge: T("Ajouter un service"),
            refund: T("Rembourser"),
            edit: T("Modifier la réservation"),
          }[modal]
        }
      >
        {r && (
          <Form
            form={form}
            layout="vertical"
            requiredMark={false}
            style={{ marginTop: 12 }}
          >
            {modal === "confirm" && <ConfirmPayment r={r} form={form} />}
            {modal === "pay" && (
              <>
                <PaymentFields max={r.balance} required />
                <Form.Item name="notes" label={T("Note")}>
                  <Input />
                </Form.Item>
              </>
            )}
            {modal === "checkin" && (
              <>
                <Alert
                  type="info"
                  showIcon
                  style={{ marginBottom: 16 }}
                  title={T("Vérifiez la pièce d’identité du client et complétez la fiche de police.")}
                />
                <Row gutter={12}>
                  <Col xs={12} md={8}>
                    <Form.Item
                      name="id_type"
                      label={T("Type de pièce")}
                      rules={[{ required: true, message: T("Obligatoire") }]}
                    >
                      <Select
                        options={[
                          T("CNI"),
                          T("Passeport"),
                          T("Permis"),
                          T("Carte de séjour"),
                        ].map((v) => ({ value: v, label: v }))}
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={12} md={8}>
                    <Form.Item
                      name="id_number"
                      label={T("Numéro")}
                      rules={[{ required: true, message: T("Obligatoire") }]}
                    >
                      <Input />
                    </Form.Item>
                  </Col>
                  <Col xs={12} md={8}>
                    <Form.Item name="id_expiry_date" label={T("Expire le")}>
                      <DatePicker
                        format="DD/MM/YYYY"
                        style={{ width: "100%" }}
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={12} md={8}>
                    <Form.Item name="nationality" label={T("Nationalité")}>
                      <Input />
                    </Form.Item>
                  </Col>
                  <Col xs={12} md={8}>
                    <Form.Item name="date_of_birth" label={T("Né(e) le")}>
                      <DatePicker
                        format="DD/MM/YYYY"
                        style={{ width: "100%" }}
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={12} md={8}>
                    <Form.Item name="profession" label={T("Profession")}>
                      <Input />
                    </Form.Item>
                  </Col>
                  <Col span={24}>
                    <Form.Item name="address" label={T("Adresse")}>
                      <Input />
                    </Form.Item>
                  </Col>
                </Row>
                {r.balance > 0 && (
                  <>
                    <Typography.Text className="bo-eyebrow">{T("Encaissement à l’arrivée (optionnel)")}</Typography.Text>
                    <PaymentFields max={r.balance} />
                  </>
                )}
              </>
            )}
            {modal === "checkout" && (
              <>
                <Descriptions
                  size="small"
                  column={1}
                  bordered
                  style={{ marginBottom: 16 }}
                  items={[
                    {
                      key: "t",
                      label: T("Total du séjour"),
                      children: money(r.total_amount),
                    },
                    {
                      key: "p",
                      label: T("Déjà payé"),
                      children: money(r.amount_paid),
                    },
                    {
                      key: "b",
                      label: <b>{T("Solde à encaisser")}</b>,
                      children: (
                        <Money
                          value={r.balance}
                          tone={r.balance > 0 ? "bad" : "good"}
                        />
                      ),
                    },
                  ]}
                />
                {r.balance > 0 && <PaymentFields max={r.balance} />}
                {r.caution_amount > 0 && (
                  <Form.Item name="caution_returned" valuePropName="checked">
                    <Checkbox>{T("Caution de")}{" "}{money(r.caution_amount)}{" "}{T("restituée")}</Checkbox>
                  </Form.Item>
                )}
                {r.check_out > today && (
                  <Form.Item name="early" valuePropName="checked">
                    <Checkbox>{T("Départ anticipé : recalculer le séjour à aujourd’hui")}</Checkbox>
                  </Form.Item>
                )}
                {isGerant && r.balance > 0 && (
                  <Form.Item name="force" valuePropName="checked">
                    <Checkbox>{T("Forcer le départ malgré un solde impayé")}</Checkbox>
                  </Form.Item>
                )}
              </>
            )}
            {modal === "cancel" && (
              <>
                {r.amount_paid > 0 && (
                  <Alert
                    type="warning"
                    showIcon
                    style={{ marginBottom: 12 }}
                    title={T("{0} déjà encaissé : un responsable pourra effectuer un remboursement.", [money(r.amount_paid)])}
                  />
                )}
                <Form.Item
                  name="reason"
                  label={T("Motif d’annulation")}
                  rules={[{ required: true, message: T("Motif obligatoire") }]}
                >
                  <Input.TextArea
                    rows={3}
                    placeholder={T("Ex. : changement de programme du client")}
                  />
                </Form.Item>
              </>
            )}
            {modal === "charge" && (
              <Row gutter={12}>
                <Col span={12}>
                  <Form.Item name="category" label={T("Catégorie")}>
                    <Select options={options(CHARGE_CATS)} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="description"
                    label={T("Description")}
                    rules={[{ required: true, message: T("Obligatoire") }]}
                  >
                    <Input placeholder={T("Dîner, 2 couverts…")} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="quantity" label={T("Quantité")}>
                    <InputNumber min={1} style={{ width: "100%" }} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="unit_price"
                    label={T("Prix unitaire")}
                    rules={[{ required: true, message: T("Obligatoire") }]}
                  >
                    <InputNumber min={0} step={500} style={{ width: "100%" }} />
                  </Form.Item>
                </Col>
              </Row>
            )}
            {modal === "refund" && (
              <>
                <Form.Item name="payment_id" hidden>
                  <Input />
                </Form.Item>
                <Row gutter={12}>
                  <Col span={12}>
                    <Form.Item
                      name="amount"
                      label={T("Montant à rembourser")}
                      rules={[{ required: true }]}
                    >
                      <InputNumber min={1} style={{ width: "100%" }} />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item name="method" label={T("Mode")}>
                      <Select options={methodOptions} />
                    </Form.Item>
                  </Col>
                </Row>
                <Form.Item
                  name="reason"
                  label={T("Motif")}
                  rules={[{ required: true, message: T("Motif obligatoire") }]}
                >
                  <Input />
                </Form.Item>
              </>
            )}
            {modal === "edit" && (
              <Row gutter={12}>
                <Col xs={24} md={12}>
                  <Form.Item name="accommodation_id" label={T("Hébergement")}>
                    <Select
                      options={accs.map((a) => ({
                        value: a.id,
                        label: `${a.code} · ${a.name}`,
                      }))}
                      loading={!accs.length}
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    name="dates"
                    label={T("Dates")}
                    rules={[{ required: true }]}
                  >
                    <DatePicker.RangePicker
                      format="DD/MM/YYYY"
                      style={{ width: "100%" }}
                      allowClear={false}
                    />
                  </Form.Item>
                </Col>
                <Col xs={8}>
                  <Form.Item name="adults" label={T("Adultes")}>
                    <InputNumber min={1} style={{ width: "100%" }} />
                  </Form.Item>
                </Col>
                <Col xs={8}>
                  <Form.Item name="children" label={T("Enfants")}>
                    <InputNumber min={0} style={{ width: "100%" }} />
                  </Form.Item>
                </Col>
                <Col xs={8}>
                  <Form.Item name="source" label={T("Canal")}>
                    <Select options={options(SOURCES)} />
                  </Form.Item>
                </Col>
                <Col xs={12}>
                  <Form.Item name="discount_amount" label={T("Remise")}>
                    <InputNumber
                      min={0}
                      step={1000}
                      style={{ width: "100%" }}
                      disabled={!isGerant}
                    />
                  </Form.Item>
                </Col>
                <Col xs={12}>
                  <Form.Item name="discount_reason" label={T("Motif de remise")}>
                    <Input disabled={!isGerant} />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item name="special_requests" label={T("Demandes du client")}>
                    <Input.TextArea rows={2} />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item name="internal_notes" label={T("Note interne")}>
                    <Input.TextArea rows={2} />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Alert
                    type="info"
                    showIcon
                    title={T("Le prix est recalculé automatiquement et la disponibilité est vérifiée.")}
                  />
                </Col>
              </Row>
            )}
          </Form>
        )}
      </Modal>
    </>
  );
}
