import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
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
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchCounts = async () => {
      try {
        const res = await graphql(
          `query HomeDashboardCounts {
            individuals(first: 1) { totalCount }
            groups(first: 1) { totalCount }
            tickets(first: 1) { totalCount }
            payrolls(first: 1) { totalCount }
          }`
        );
        if (mounted && res?.data) {
          setCounts({
            individuals: res.data.individuals?.totalCount ?? 0,
            households: res.data.groups?.totalCount ?? 0,
            openTickets: res.data.tickets?.totalCount ?? 0,
            pendingPayrolls: res.data.payrolls?.totalCount ?? 0,
          });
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
  }, []);

  if (enableCustomDashboard) {
    return <Contributions contributionKey="home.HomePage.customDashboard" />;
  }

  const kpis = [
    {
      label: formatMessage("kpi.individuals"),
      value: counts.individuals,
      icon: <PeopleIcon style={{ color: "#0F766E" }} />,
      route: "/individual/individuals",
    },
    {
      label: formatMessage("kpi.households"),
      value: counts.households,
      icon: <HomeWorkIcon style={{ color: "#0F766E" }} />,
      route: "/individual/groups",
    },
    {
      label: formatMessage("kpi.openTickets"),
      value: counts.openTickets,
      icon: <ReportProblemIcon style={{ color: "#0F766E" }} />,
      route: "/grievance/tickets",
    },
    {
      label: formatMessage("kpi.pendingPayrolls"),
      value: counts.pendingPayrolls,
      icon: <AccountBalanceWalletIcon style={{ color: "#0F766E" }} />,
      route: "/payroll/payrolls",
    },
  ];

  const months = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun"];
  const bars = [42, 65, 58, 80, 74, 92];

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
                    {loading ? "—" : kpi.value}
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
          onClick={() => history.push("/individual/individuals/add")}
        >
          {formatMessage("shortcuts.newIndividual")}
        </Button>
        <Button
          variant="outlined"
          style={{ borderColor: "#E5E7EB", backgroundColor: "#FFFFFF", textTransform: "none" }}
          onClick={() => history.push("/grievance/tickets/add")}
        >
          {formatMessage("shortcuts.newTicket")}
        </Button>
        <Button
          variant="outlined"
          style={{ borderColor: "#E5E7EB", backgroundColor: "#FFFFFF", textTransform: "none" }}
          onClick={() => history.push("/payroll/payrolls")}
        >
          {formatMessage("shortcuts.payments")}
        </Button>
        <Button
          variant="outlined"
          style={{ borderColor: "#E5E7EB", backgroundColor: "#FFFFFF", textTransform: "none" }}
          onClick={() => history.push("/tasks_management/tasks")}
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
          <svg width="100%" height="140" viewBox="0 0 600 140" preserveAspectRatio="none">
            {bars.map((val, idx) => {
              const x = idx * 95 + 25;
              const h = val;
              const y = 110 - h;
              return (
                <g key={months[idx]}>
                  <rect x={x} y={y} width="48" height={h} rx="4" fill="#0F766E" opacity="0.85" />
                  <text x={x + 24} y="130" textAnchor="middle" fontSize="12" fill="#6B7280">
                    {months[idx]}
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
