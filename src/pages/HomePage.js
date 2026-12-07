import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useHistory } from "react-router-dom";
import {
  Box,
  Button,
  Grid,
  Paper,
  Typography,
  List,
  ListItem,
  ListItemText,
} from "@material-ui/core";
import PeopleIcon from "@material-ui/icons/People";
import HomeWorkIcon from "@material-ui/icons/HomeWork";
import ReportProblemIcon from "@material-ui/icons/ReportProblem";
import AccountBalanceWalletIcon from "@material-ui/icons/AccountBalanceWallet";
import {
  Contributions,
  useModulesManager,
  useTranslations,
  graphql,
} from "@stssocialst-stp/fe-core";
import { DEFAULT } from "../constants";

const cardStyle = {
  backgroundColor: "#FFFFFF",
  border: "1px solid #E5E7EB",
  borderRadius: 8,
  padding: 20,
  boxShadow: "none",
  height: "100%",
};

const HomePage = (props) => {
  const dispatch = useDispatch();
  const history = useHistory();
  const modulesManager = useModulesManager();
  const { formatMessage } = useTranslations("home", modulesManager);
  const mutations = useSelector((state) => state.core?.mutations || []);

  const enableCustomDashboard = modulesManager.getConf(
    "fe-home",
    "HomePage.enableCustomDashboard",
    DEFAULT.ENABLE_CUSTOM_DASHBOARD
  );

  const [counts, setCounts] = useState({
    individuals: 0,
    households: 0,
    openTickets: 0,
    pendingPayrolls: 0,
  });
  const [monthlyPayments, setMonthlyPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchCounts = async () => {
      try {
        const res = await dispatch(
          graphql(
            `query HomeDashboardSummary {
              dashboardSummary {
                individualsCount
                householdsCount
                openTicketsCount
                pendingPayrollsCount
                monthlyPayments {
                  month
                  count
                  amount
                }
              }
            }`,
            "HOME_DASHBOARD_SUMMARY"
          )
        );
        const summary = res?.payload?.data?.dashboardSummary;
        if (mounted && summary) {
          setCounts({
            individuals: summary.individualsCount ?? 0,
            households: summary.householdsCount ?? 0,
            openTickets: summary.openTicketsCount ?? 0,
            pendingPayrolls: summary.pendingPayrollsCount ?? 0,
          });
          if (Array.isArray(summary.monthlyPayments)) {
            setMonthlyPayments(summary.monthlyPayments);
          }
        }
      } catch (_e) {
        // graceful fallback to 0
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchCounts();
    return () => {
      mounted = false;
    };
  }, [dispatch]);

  if (enableCustomDashboard) {
    return <Contributions contributionKey="home.HomePage.customDashboard" />;
  }

  const kpis = [
    {
      label: formatMessage("kpi.individuals"),
      value: counts.individuals,
      icon: <PeopleIcon style={{ color: "#0F766E" }} />,
      route: "/individuals",
    },
    {
      label: formatMessage("kpi.households"),
      value: counts.households,
      icon: <HomeWorkIcon style={{ color: "#0F766E" }} />,
      route: "/groups",
    },
    {
      label: formatMessage("kpi.openTickets"),
      value: counts.openTickets,
      icon: <ReportProblemIcon style={{ color: "#0F766E" }} />,
      route: "/tickets",
    },
    {
      label: formatMessage("kpi.pendingPayrolls"),
      value: counts.pendingPayrolls,
      icon: <AccountBalanceWalletIcon style={{ color: "#0F766E" }} />,
      route: "/payrolls",
    },
  ];

  const chartData = monthlyPayments.length > 0
    ? monthlyPayments
    : [
        { month: "Jan", count: 0 },
        { month: "Fev", count: 0 },
        { month: "Mar", count: 0 },
        { month: "Abr", count: 0 },
        { month: "Mai", count: 0 },
        { month: "Jun", count: 0 },
      ];
  const maxVal = Math.max(1, ...chartData.map((d) => d.count || 0));

  return (
    <Box p={3} style={{ backgroundColor: "#F7F8FA", minHeight: "calc(100vh - 64px)" }}>
      {/* M1: KPI Cards */}
      <Grid container spacing={2}>
        {kpis.map((kpi) => (
          <Grid item xs={12} sm={6} md={3} key={kpi.route}>
            <Paper
              style={{ ...cardStyle, cursor: "pointer" }}
              onClick={() => history.push(kpi.route)}
            >
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <div>
                  <Typography variant="body2" style={{ color: "#6B7280", fontWeight: 500 }}>
                    {kpi.label}
                  </Typography>
                  <Typography variant="h4" style={{ color: "#111827", fontWeight: 700, marginTop: 6 }}>
                    {loading ? "—" : new Intl.NumberFormat("pt-PT").format(kpi.value || 0)}
                  </Typography>
                </div>
                <Box
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 8,
                    backgroundColor: "rgba(15, 118, 110, 0.1)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {kpi.icon}
                </Box>
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* M4: Quick Shortcuts */}
      <Box mt={3} mb={3} display="flex" flexWrap="wrap" style={{ gap: 12 }}>
        <Button
          variant="contained"
          style={{ backgroundColor: "#0F766E", color: "#FFFFFF", textTransform: "none", fontWeight: 600 }}
          onClick={() => history.push("/individuals/individual")}
        >
          {formatMessage("shortcuts.newIndividual")}
        </Button>
        <Button
          variant="outlined"
          style={{ borderColor: "#E5E7EB", backgroundColor: "#FFFFFF", textTransform: "none" }}
          onClick={() => history.push("/ticket/newTicket")}
        >
          {formatMessage("shortcuts.newTicket")}
        </Button>
        <Button
          variant="outlined"
          style={{ borderColor: "#E5E7EB", backgroundColor: "#FFFFFF", textTransform: "none" }}
          onClick={() => history.push("/payrolls")}
        >
          {formatMessage("shortcuts.payments")}
        </Button>
        <Button
          variant="outlined"
          style={{ borderColor: "#E5E7EB", backgroundColor: "#FFFFFF", textTransform: "none" }}
          onClick={() => history.push("/tasks")}
        >
          {formatMessage("shortcuts.tasks")}
        </Button>
      </Box>

      {/* M2 & M3: Tasks + Recent Activity */}
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Paper style={cardStyle}>
            <Typography variant="subtitle1" style={{ fontWeight: 600, color: "#111827", marginBottom: 12 }}>
              {formatMessage("tasks.title")}
            </Typography>
            <Typography variant="body2" style={{ color: "#6B7280" }}>
              {formatMessage("tasks.empty")}
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper style={cardStyle}>
            <Typography variant="subtitle1" style={{ fontWeight: 600, color: "#111827", marginBottom: 12 }}>
              {formatMessage("recent.title")}
            </Typography>
            {mutations.length === 0 ? (
              <Typography variant="body2" style={{ color: "#6B7280" }}>
                {formatMessage("recent.empty")}
              </Typography>
            ) : (
              <List dense disablePadding>
                {mutations.slice(0, 5).map((m, i) => (
                  <ListItem key={i} disableGutters>
                    <ListItemText
                      primary={m.clientMutationLabel || "Action"}
                      secondary={m.clientMutationDate || ""}
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* M5: Lightweight SVG Payments Chart */}
      <Box mt={2}>
        <Paper style={cardStyle}>
          <Typography variant="subtitle1" style={{ fontWeight: 600, color: "#111827", marginBottom: 16 }}>
            {formatMessage("chart.title")}
          </Typography>
          <svg width="100%" height="160" viewBox="0 0 600 160" preserveAspectRatio="none">
            {[25, 65, 105].map((gy) => (
              <line key={gy} x1="15" y1={gy} x2="585" y2={gy} stroke="#E5E7EB" strokeDasharray="3 3" />
            ))}
            {chartData.map((pt, idx) => {
              const x = idx * 95 + 25;
              const h = Math.max(4, Math.round(((pt.count || 0) / maxVal) * 95));
              const y = 120 - h;
              return (
                <g key={pt.month || idx}>
                  <title>{`${pt.month}: ${new Intl.NumberFormat("pt-PT").format(pt.count || 0)}`}</title>
                  <text x={x + 24} y={y - 6} textAnchor="middle" fontSize="11" fontWeight="600" fill="#374151">
                    {pt.count || 0}
                  </text>
                  <rect x={x} y={y} width="48" height={h} rx="4" fill="#0F766E" opacity="0.88" />
                  <text x={x + 24} y="142" textAnchor="middle" fontSize="12" fill="#6B7280">
                    {pt.month}
                  </text>
                </g>
              );
            })}
          </svg>
        </Paper>
      </Box>
    </Box>
  );
};

export default HomePage;
