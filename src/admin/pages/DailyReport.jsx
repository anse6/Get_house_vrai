import { useState } from "react";
import PrintHeader from '../components/PrintHeader'
import {
  Alert,
  Typography,
  Button,
  Card,
  DatePicker,
  Select,
  Skeleton,
  Table,
  Tabs,
  Tag,
} from "antd";
import {
  PrinterOutlined,
  WalletOutlined,
  LoginOutlined,
  LogoutOutlined,
  CalendarOutlined,
  CloseCircleOutlined,
  PercentageOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { useAuth } from "../auth/AuthContext";
import { useFetch } from "../utils/hooks";
import { METHODS, dateLong, money, pct, time } from "../utils/format";
import {
  Ref,
  Cols,
  Kpi,
  Meter,
  Money,
  PageHeader,
  ResStatus,
} from "../components/ui";
import { SERIES } from "../theme";
import { useBO } from "../components/AppLayout";
import { PersonCell } from "../components/AvatarWithPopover";
import { T, tmap } from '../i18n'

const resCols = tmap([
  { title: "Réf.", dataIndex: "reference", render: (v) => <Ref>{v}</Ref> },
  {
    title: "Client",
    dataIndex: "client_name",
    render: (v, r) => <PersonCell name={v} phone={r.client_phone} size={28} />,
  },
  { title: "Hébergement", dataIndex: "accommodation_code" },
  {
    title: "Statut",
    dataIndex: "status",
    render: (v) => <ResStatus value={v} />,
  },
  {
    title: "Total",
    dataIndex: "total_amount",
    align: "right",
    render: (v) => money(v),
  },
]);

export default function DailyReport() {
  const { isManager, user } = useAuth();
  const { openReservation, refreshKey } = useBO();
  const [day, setDay] = useState(dayjs());
  const [userId, setUserId] = useState();
  const { data: staff } = useFetch(
    "/users",
    { per_page: 100 },
    { skip: !isManager },
  );
  const { data: d } = useFetch("/reports/daily", {
    date: day.format("YYYY-MM-DD"),
    user_id: userId,
    _r: refreshKey,
  });

  const s = d?.summary;
  const byMethodTotal = s?.by_method.reduce((a, m) => a + m.amount, 0) || 0;
  const row = (r) => ({
    onClick: () => openReservation(r.id),
    style: { cursor: "pointer" },
  });

  return (
    <>
      <PageHeader
        title={isManager ? T("Rapport journalier") : T("Ma caisse du jour")}
        subtitle={`${dateLong(day)} · ${T(d?.user || "")}`}
        actions={
          <>
            <DatePicker
              value={day}
              onChange={(v) => v && setDay(v)}
              format="DD/MM/YYYY"
              allowClear={false}
              disabledDate={(x) => x.isAfter(dayjs())}
            />
            {isManager && (
              <Select
                allowClear
                placeholder={T("Tout le personnel")}
                style={{ minWidth: 200 }}
                value={userId}
                onChange={setUserId}
                options={[
                  { value: user.id, label: T("{0} (moi)", [user.full_name]) },
                  ...(staff || []).map((u) => ({
                    value: u.id,
                    label: u.full_name,
                  })),
                ]}
              />
            )}
            <Button
              type="primary"
              icon={<PrinterOutlined />}
              onClick={() => window.print()}
            >{T("Imprimer")}</Button>
          </>
        }
      />
      <PrintHeader
        title={T("Rapport de service")}
        subtitle={`${dateLong(day)}${d?.user ? ` · ${d.user}` : ''}`}
        meta={`${T("Imprimé le")} ${dayjs().format("DD/MM/YYYY HH:mm")}`}
      />
      {!d ? (
        <Skeleton active paragraph={{ rows: 10 }} />
      ) : (
        <>
          <Cols style={{ marginTop: 0 }}>
            <Kpi
              label={T("Total encaissé")}
              value={money(s.collected)}
              icon={<WalletOutlined />}
              tone="#138a52"
            />
            <Kpi
              label={T("Espèces à remettre")}
              value={money(s.cash_to_hand_over)}
              icon={<WalletOutlined />}
              tone="#e2a507"
              hint={T("Espèces reçues {0} − dépenses espèces {1}", [money(s.cash_collected), money(s.cash_expenses)])}
            />
            <Kpi
              label={T("Check-in / check-out")}
              value={`${s.check_ins} / ${s.check_outs}`}
              icon={<LoginOutlined />}
              tone="#2a78d6"
              hint={T("{0} réservation(s) créée(s)", [s.reservations_created])}
            />
            <Kpi
              label={T("Occupation ce soir")}
              value={pct(s.occupancy_tonight)}
              icon={<PercentageOutlined />}
              tone="#6250d6"
              hint={T("{0} annulation(s)", [s.cancellations])}
            />
          </Cols>

          <Cols kind="main">
            <Card
              title={T("Détail des encaissements")}
              styles={{ body: { padding: 0 } }}
            >
              <Table
                childrenColumnName="__rows"
                size="small"
                rowKey="id"
                dataSource={d.payments}
                pagination={false}
                onRow={(p) => ({
                  onClick: () => openReservation(p.reservation_id),
                  style: { cursor: "pointer" },
                })}
                locale={{ emptyText: T("Aucun encaissement ce jour") }}
                scroll={{ x: 560 }}
                columns={[
                  {
                    title: T("Heure"),
                    dataIndex: "paid_at",
                    render: time,
                    width: 70,
                  },
                  {
                    title: T("Reçu"),
                    dataIndex: "receipt_number",
                    render: (v) => <Ref>{v}</Ref>,
                  },
                  { title: T("Réservation"), dataIndex: "reservation_reference" },
                  {
                    title: T("Mode"),
                    dataIndex: "method",
                    render: (v) => <Tag variant="filled">{METHODS[v]}</Tag>,
                  },
                  {
                    title: T("Par"),
                    dataIndex: "received_by_name",
                    render: (v) => v && <PersonCell name={v} size={26} />,
                  },
                  {
                    title: T("Montant"),
                    dataIndex: "amount",
                    align: "right",
                    render: (v) => (
                      <Money value={v} tone={v < 0 ? "bad" : undefined} />
                    ),
                  },
                ]}
                summary={() =>
                  d.payments.length ? (
                    <Table.Summary.Row>
                      <Table.Summary.Cell index={0} colSpan={5}>
                        <b>{T("Total")}</b>
                      </Table.Summary.Cell>
                      <Table.Summary.Cell index={1} align="right">
                        <b>{money(d.payments.reduce((t, p) => t + Number(p.amount), 0))}</b>
                      </Table.Summary.Cell>
                    </Table.Summary.Row>
                  ) : null
                }
              />
            </Card>
            <Card title={T("Par mode de paiement")}>
              {s.by_method.length ? (
                s.by_method.map((m, i) => (
                  <Meter
                    key={m.method}
                    swatch
                    label={`${METHODS[m.method]} (${m.count})`}
                    value={m.amount}
                    max={byMethodTotal}
                    color={SERIES[i]}
                  />
                ))
              ) : (
                <Typography.Text type="secondary">{T("Aucun encaissement.")}</Typography.Text>
              )}
              <Alert
                type="warning"
                showIcon
                icon={<WalletOutlined />}
                style={{ marginTop: 16 }}
                title={T("Espèces à remettre en fin de service : {0}", [money(s.cash_to_hand_over)])}
                description={T("Comptez la caisse et remettez ce montant au responsable.")}
              />
              <div
                className="bo-print-only"
                style={{
                  marginTop: 40,
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <span>{T("Signature réceptionniste : ____________")}</span>
                <span>{T("Signature responsable : ____________")}</span>
              </div>
            </Card>
          </Cols>

          {d.minibar_sales?.length > 0 && (
            <Card
              style={{ marginTop: 16 }}
              title={T("Mini-bar comptant ({0})", [s.minibar_sales])}
              extra={<b>{money(s.minibar_cash)}</b>}
              styles={{ body: { padding: 0 } }}
            >
              <Table
                childrenColumnName="__rows"
                size="small"
                rowKey="id"
                dataSource={d.minibar_sales}
                pagination={false}
                scroll={{ x: 520 }}
                columns={[
                  { title: T("Heure"), dataIndex: "sold_at", render: time, width: 70 },
                  { title: T("Référence"), dataIndex: "reference", render: (v) => <Ref>{v}</Ref> },
                  { title: T("Produits"), dataIndex: "summary" },
                  { title: T("Mode"), dataIndex: "payment_method", render: (v) => <Tag variant="filled">{METHODS[v]}</Tag> },
                  { title: T("Montant"), dataIndex: "total_amount", align: "right", render: (v) => <Money value={v} /> },
                ]}
              />
            </Card>
          )}

          <Card style={{ marginTop: 16 }}>
            <Tabs
              items={[
                {
                  key: "in",
                  label: (
                    <span>
                      <LoginOutlined />{" "}{T("Check-in (")}{d.check_ins.length})
                    </span>
                  ),
                  children: (
                    <Table
                      childrenColumnName="__rows"
                      size="small"
                      rowKey="id"
                      columns={resCols}
                      dataSource={d.check_ins}
                      pagination={false}
                      onRow={row}
                    />
                  ),
                },
                {
                  key: "out",
                  label: (
                    <span>
                      <LogoutOutlined />{" "}{T("Check-out (")}{d.check_outs.length})
                    </span>
                  ),
                  children: (
                    <Table
                      childrenColumnName="__rows"
                      size="small"
                      rowKey="id"
                      columns={resCols}
                      dataSource={d.check_outs}
                      pagination={false}
                      onRow={row}
                    />
                  ),
                },
                {
                  key: "new",
                  label: (
                    <span>
                      <CalendarOutlined />{" "}{T("Créées (")}{d.reservations_created.length})
                    </span>
                  ),
                  children: (
                    <Table
                      childrenColumnName="__rows"
                      size="small"
                      rowKey="id"
                      columns={resCols}
                      dataSource={d.reservations_created}
                      pagination={false}
                      onRow={row}
                    />
                  ),
                },
                {
                  key: "cancel",
                  label: (
                    <span>
                      <CloseCircleOutlined />{" "}{T("Annulations (")}{d.cancellations.length})
                    </span>
                  ),
                  children: (
                    <Table
                      childrenColumnName="__rows"
                      size="small"
                      rowKey="id"
                      columns={resCols}
                      dataSource={d.cancellations}
                      pagination={false}
                      onRow={row}
                    />
                  ),
                },
              ]}
            />
          </Card>
        </>
      )}
    </>
  );
}
