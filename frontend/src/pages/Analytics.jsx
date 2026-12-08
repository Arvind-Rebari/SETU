
import { useEffect, useMemo, useState } from "react";
import {
  Users,
  ClipboardList,
  CheckCircle2,
  Clock3,
  AlertCircle,
  TrendingUp,
  Activity,
  RefreshCw
} from "lucide-react";
import "./Analytics.css";

const PATIENTS_API = "http://localhost:5000/api/patients";
const REFERRALS_API = "http://localhost:5000/api/referrals";

function normalize(value) {
  return String(value || "").trim().toLowerCase();
}

function getReferralDate(referral) {
  const value =
    referral.created_at ||
    referral.referral_date ||
    referral.createdAt;

  if (!value) return null;

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export default function Analytics() {
  const [patients, setPatients] = useState([]);
  const [referrals, setReferrals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAnalytics() {
    try {
      setLoading(true);
      setError("");

      const [patientsResponse, referralsResponse] =
        await Promise.all([
          fetch(PATIENTS_API),
          fetch(REFERRALS_API)
        ]);

      if (!patientsResponse.ok || !referralsResponse.ok) {
        throw new Error("Unable to load analytics data.");
      }

      const patientsData = await patientsResponse.json();
      const referralsData = await referralsResponse.json();

      setPatients(patientsData.patients || []);
      setReferrals(referralsData.referrals || []);
    } catch (err) {
      console.error("Analytics error:", err);
      setError(
        "Unable to load analytics. Please check your backend connection."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAnalytics();
  }, []);

  const stats = useMemo(() => {
    const accepted = referrals.filter(
      (r) => normalize(r.status) === "accepted"
    ).length;

    const rejected = referrals.filter(
      (r) => normalize(r.status) === "rejected"
    ).length;

    const pending = referrals.filter((r) =>
      ["pending", "received", "in review"].includes(
        normalize(r.status)
      )
    ).length;

    const urgent = referrals.filter(
      (r) => normalize(r.priority) === "urgent"
    ).length;

    return {
      totalPatients: patients.length,
      totalReferrals: referrals.length,
      accepted,
      rejected,
      pending,
      urgent
    };
  }, [patients, referrals]);

  const monthlyData = useMemo(() => {
    const now = new Date();

    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - (5 - index),
        1
      );

      return {
        key: `${date.getFullYear()}-${date.getMonth()}`,
        label: date.toLocaleString("en-IN", {
          month: "short"
        }),
        count: 0
      };
    });

    referrals.forEach((referral) => {
      const date = getReferralDate(referral);
      if (!date) return;

      const key = `${date.getFullYear()}-${date.getMonth()}`;
      const month = months.find((item) => item.key === key);

      if (month) month.count += 1;
    });

    return months;
  }, [referrals]);

  const maxMonthlyCount = Math.max(
    ...monthlyData.map((item) => item.count),
    1
  );

  const statusData = [
    { label: "Accepted", count: stats.accepted, color: "accepted" },
    { label: "Pending", count: stats.pending, color: "pending" },
    { label: "Rejected", count: stats.rejected, color: "rejected" }
  ];

  const maxStatusCount = Math.max(
    ...statusData.map((item) => item.count),
    1
  );

  const cards = [
    {
      title: "Total Patients",
      value: stats.totalPatients,
      description: "Patient records",
      icon: Users,
      color: "green"
    },
    {
      title: "Total Referrals",
      value: stats.totalReferrals,
      description: "Referral records",
      icon: ClipboardList,
      color: "blue"
    },
    {
      title: "Accepted Referrals",
      value: stats.accepted,
      description: "Successfully accepted",
      icon: CheckCircle2,
      color: "purple"
    },
    {
      title: "Pending Referrals",
      value: stats.pending,
      description: "Awaiting action",
      icon: Clock3,
      color: "orange"
    }
  ];

  if (loading) {
    return (
      <div className="analytics-message">
        <Activity size={25} />
        <p>Loading your clinic analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="analytics-message analytics-error">
        <AlertCircle size={25} />
        <p>{error}</p>
        <button onClick={loadAnalytics}>
          <RefreshCw size={16} /> Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="analytics-page">
      <section className="analytics-heading">
        <div>
          <span className="analytics-eyebrow">
            CLINIC PERFORMANCE
          </span>
          <h1>Analytics Overview</h1>
          <p>
            Understand your patients, referrals and clinic activity
            at a glance.
          </p>
        </div>

        <button
          className="analytics-refresh"
          onClick={loadAnalytics}
        >
          <RefreshCw size={16} />
          Refresh Data
        </button>
      </section>

      <section className="analytics-stat-grid">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <article className="analytics-stat-card" key={card.title}>
              <div className={`analytics-stat-icon ${card.color}`}>
                <Icon size={22} />
              </div>

              <div>
                <p>{card.title}</p>
                <h2>{card.value}</h2>
                <span>{card.description}</span>
              </div>
            </article>
          );
        })}
      </section>

      <section className="analytics-highlight-grid">
        <article className="analytics-highlight urgent-highlight">
          <div className="highlight-icon">
            <AlertCircle size={22} />
          </div>
          <div>
            <span>Urgent Referrals</span>
            <h2>{stats.urgent}</h2>
            <p>Require priority attention</p>
          </div>
        </article>

        <article className="analytics-highlight accepted-highlight">
          <div className="highlight-icon">
            <TrendingUp size={22} />
          </div>
          <div>
            <span>Acceptance Rate</span>
            <h2>
              {stats.totalReferrals
                ? `${Math.round(
                    (stats.accepted / stats.totalReferrals) * 100
                  )}%`
                : "0%"}
            </h2>
            <p>Accepted out of all referrals</p>
          </div>
        </article>
      </section>

      <section className="analytics-chart-grid">
        <article className="analytics-panel">
          <div className="analytics-panel-heading">
            <div>
              <h3>Referral Trends</h3>
              <p>Monthly referrals over the last six months</p>
            </div>
            <TrendingUp size={20} />
          </div>

          <div className="monthly-chart">
            {monthlyData.map((month) => (
              <div className="monthly-column" key={month.key}>
                <strong>{month.count}</strong>

                <div className="monthly-bar-track">
                  <div
                    className="monthly-bar"
                    style={{
                      height: `${
                        (month.count / maxMonthlyCount) * 100
                      }%`
                    }}
                  />
                </div>

                <span>{month.label}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="analytics-panel">
          <div className="analytics-panel-heading">
            <div>
              <h3>Referral Status</h3>
              <p>Current referral distribution</p>
            </div>
            <Activity size={20} />
          </div>

          <div className="status-chart">
            {statusData.map((item) => (
              <div className="status-item" key={item.label}>
                <div className="status-label">
                  <span>
                    <i className={`status-dot ${item.color}`} />
                    {item.label}
                  </span>
                  <strong>{item.count}</strong>
                </div>

                <div className="status-track">
                  <div
                    className={`status-fill ${item.color}`}
                    style={{
                      width: `${
                        (item.count / maxStatusCount) * 100
                      }%`
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="status-total">
            <span>Total referrals</span>
            <strong>{stats.totalReferrals}</strong>
          </div>
        </article>
      </section>

      <section className="analytics-footer-note">
        <Activity size={19} />
        <p>
          Analytics are calculated from the referral and patient
          records currently returned by your SETU backend.
        </p>
      </section>
    </div>
  );
}
