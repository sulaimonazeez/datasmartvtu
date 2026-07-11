import SEO from "../components/ui/seo.jsx";
import React, { useState, useEffect, useContext, useMemo } from "react";
import {
  ArrowLeft, User, Mail, Phone, MapPin, Calendar,
  ChevronRight, Shield, Bell, HelpCircle, LogOut,
  Copy, CheckCircle2, Gift, ExternalLink, KeyRound
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import axiosInstance from "../api/utilities.jsx";
import { AuthContext } from "../context/authContext.jsx";
import { BottomNav } from "../components/dashboard/BottomNav.jsx";

const Skeleton = ({ className }) => <div className={`skeleton ${className}`} />;

const UserProfile = () => {
  const navigate = useNavigate();
  const { logout } = useContext(AuthContext);
  const [data, setData]           = useState(null);
  const [loading, setLoading]     = useState(true);
  const [copied, setCopied]       = useState(false);
  const [refCopied, setRefCopied] = useState(false);

  useEffect(() => {
    axiosInstance.get("/api/profile")
      .then(res => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const displayName = useMemo(
    () => loading ? "Loading…" : `${data?.firstname || data?.firstName || ""} ${data?.lastname || data?.lastName || ""}`.trim(),
    [loading, data]
  );
  const initials = useMemo(
    () => displayName.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase(),
    [displayName]
  );
  const joined = useMemo(
    () => data?.createdAt
      ? new Date(data.createdAt).toLocaleDateString("en-NG", { month: "long", year: "numeric" })
      : "—",
    [data]
  );

  const copyId = () => {
    navigator.clipboard.writeText(data?._id || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const copyRefLink = () => {
    const link = `https://paystar.com.ng/accounts/create?ref=${data?.referralCode || ""}`;
    navigator.clipboard.writeText(link);
    setRefCopied(true);
    setTimeout(() => setRefCopied(false), 2200);
  };

  const infoItems = [
    { icon: <Mail size={16}/>,     label: "Email",        value: loading ? null : data?.email },
    { icon: <Phone size={16}/>,    label: "Phone",        value: loading ? null : data?.phoneNumber },
    { icon: <MapPin size={16}/>,   label: "Country",      value: "Nigeria" },
    { icon: <Calendar size={16}/>, label: "Member since", value: joined },
  ];

  const menuItems = [
    {
      icon: <Shield size={18}/>, label: "Security & PIN",
      sub: "Update PIN, 2FA settings",
      action: () => navigate("/pin/update"),
      color: "text-blue-600", bg: "bg-blue-50",
    },
    {
      icon: <KeyRound size={18}/>, label: "Change Password",
      sub: "Update your account password",
      action: () => navigate("/settings/change-password"),
      color: "text-orange-600", bg: "bg-orange-50",
    },
    {
      icon: <Bell size={18}/>, label: "Notifications",
      sub: "Manage alerts & preferences",
      action: () => navigate("/notifications"),
      color: "text-purple-600", bg: "bg-purple-50",
    },
    {
      icon: <Gift size={18}/>, label: "Refer & Earn",
      sub: "Earn ₦100 for every referral",
      action: () => navigate("/refferal"),
      color: "text-pink-600", bg: "bg-pink-50",
    },
    {
      icon: <HelpCircle size={18}/>, label: "Support",
      sub: "Get help from our team",
      action: () => navigate("/support"),
      color: "text-green-600", bg: "bg-green-50",
    },
  ];

  return (
    <>
      <SEO
        title="My Profile | PayStar Account Settings"
        description="Update your PayStar profile, security settings and referral information."
        canonical="https://paystar.com.ng/profile"
        noIndex={true}
      />

      <div style={{ minHeight: "100vh", background: "var(--bg)", paddingBottom: 80 }}>

        <div className="page-header">
          <button
            onClick={() => navigate(-1)}
            style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text2)", padding: 4 }}
          >
            <ArrowLeft size={20}/>
          </button>
          <p style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1rem" }}>Profile</p>
        </div>

        <div style={{ maxWidth: 480, margin: "0 auto", padding: "1.25rem" }}>

          {/* Avatar + Name */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              background: "var(--bg2)", border: "1px solid var(--border)",
              borderRadius: "var(--r-xl)", padding: "1.5rem",
              textAlign: "center", marginBottom: "1rem",
            }}
          >
            <div style={{
              position: "relative", display: "inline-block", marginBottom: "0.875rem",
            }}>
              <div style={{
                width: 72, height: 72, borderRadius: "50%",
                background: "linear-gradient(135deg, var(--primary), #C2410C)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontFamily: "var(--font-display)", fontWeight: 800,
                fontSize: "1.5rem", color: "#fff", margin: "0 auto",
              }}>
                {loading ? "?" : initials}
              </div>
            </div>

            {loading
              ? <Skeleton className="h-6 w-36 mx-auto mb-2"/>
              : <p style={{
                  fontFamily: "var(--font-display)", fontWeight: 700,
                  fontSize: "1.2rem", color: "var(--text)",
                }}>
                  {displayName}
                </p>
            }

            {loading
              ? <Skeleton className="h-4 w-24 mx-auto mb-3"/>
              : <p style={{ fontSize: "0.78rem", color: "var(--text3)", marginBottom: "0.875rem" }}>
                  {data?.email}
                </p>
            }

            {/* User ID copy */}
            <div
              style={{
                display: "inline-flex", alignItems: "center", gap: "0.4rem",
                background: "var(--bg3)", borderRadius: 100,
                padding: "0.3rem 0.875rem", cursor: "pointer",
              }}
              onClick={copyId}
            >
              <span style={{
                fontSize: "0.68rem", color: "var(--text3)", fontFamily: "monospace",
              }}>
                ID: {data?._id?.slice(-8) || "••••••••"}
              </span>
              {copied
                ? <CheckCircle2 size={12} color="var(--success)"/>
                : <Copy size={12} color="var(--text3)"/>
              }
            </div>
          </motion.div>

          {/* Info Cards */}
          <div style={{
            background: "var(--bg2)", border: "1px solid var(--border)",
            borderRadius: "var(--r-xl)", marginBottom: "1rem", overflow: "hidden",
          }}>
            {infoItems.map((item, i, arr) => (
              <div
                key={item.label}
                style={{
                  display: "flex", alignItems: "center",
                  gap: "0.875rem", padding: "1rem 1.25rem",
                  borderBottom: i < arr.length - 1 ? "1px solid var(--border)" : "none",
                }}
              >
                <div style={{
                  width: 36, height: 36, borderRadius: "var(--r-sm)",
                  background: "var(--primary-dim)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: "var(--primary)", flexShrink: 0,
                }}>
                  {item.icon}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: "0.68rem", color: "var(--text3)", marginBottom: "0.1rem" }}>
                    {item.label}
                  </p>
                  {loading
                    ? <Skeleton className="h-4 w-32"/>
                    : <p style={{ fontSize: "0.88rem", fontWeight: 500, color: "var(--text)" }}>
                        {item.value || "—"}
                      </p>
                  }
                </div>
              </div>
            ))}
          </div>

          {/* Referral Card */}
          {data?.referralCode && (
            <div style={{
              background: "linear-gradient(135deg, #FFF7ED, #FFF1D6)",
              border: "1px solid var(--border2)",
              borderRadius: "var(--r-xl)", padding: "1.1rem 1.25rem",
              marginBottom: "1rem",
              display: "flex", alignItems: "center", gap: "0.875rem",
            }}>
              <div style={{
                width: 44, height: 44, borderRadius: "var(--r)",
                background: "var(--primary-dim)",
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0,
              }}>
                <Gift size={20} style={{ color: "var(--primary-dark)" }}/>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{
                  fontWeight: 700, fontSize: "0.82rem",
                  color: "var(--text)", marginBottom: "0.1rem",
                }}>
                  Your referral code
                </p>
                <p style={{
                  fontSize: "0.78rem", color: "var(--primary-dark)",
                  fontFamily: "monospace", fontWeight: 700, letterSpacing: "0.06em",
                }}>
                  {data.referralCode}
                </p>
              </div>
              <button
                onClick={copyRefLink}
                style={{
                  background: refCopied ? "var(--success-bg)" : "var(--primary-dim)",
                  border: `1px solid ${refCopied ? "#BBF7D0" : "var(--border2)"}`,
                  borderRadius: "var(--r-sm)", padding: "0.5rem 0.75rem",
                  cursor: "pointer", display: "flex", alignItems: "center",
                  gap: "0.35rem",
                  color: refCopied ? "var(--success)" : "var(--primary-dark)",
                  fontSize: "0.72rem", fontWeight: 700, flexShrink: 0,
                  transition: "all 0.2s",
                }}
              >
                {refCopied
                  ? <><CheckCircle2 size={12}/> Copied!</>
                  : <><Copy size={12}/> Copy Link</>
                }
              </button>
            </div>
          )}

          {/* Settings Menu */}
          <div style={{
            background: "var(--bg2)", border: "1px solid var(--border)",
            borderRadius: "var(--r-xl)", marginBottom: "1rem", overflow: "hidden",
          }}>
            {menuItems.map((item, i, arr) => (
              <button
                key={item.label}
                onClick={item.action}
                style={{
                  display: "flex", alignItems: "center", gap: "0.875rem",
                  padding: "1rem 1.25rem",
                  borderBottom: i < arr.length - 1 ? "1px solid var(--border)" : "none",
                  background: "none", border: "none", width: "100%",
                  cursor: "pointer", textAlign: "left", transition: "background 0.15s",
                }}
                onMouseEnter={e => e.currentTarget.style.background = "var(--bg3)"}
                onMouseLeave={e => e.currentTarget.style.background = "none"}
              >
                <div
                  className={`${item.bg} ${item.color}`}
                  style={{
                    width: 36, height: 36, borderRadius: "var(--r-sm)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {item.icon}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 600, fontSize: "0.88rem", color: "var(--text)" }}>
                    {item.label}
                  </p>
                  <p style={{ fontSize: "0.72rem", color: "var(--text3)" }}>
                    {item.sub}
                  </p>
                </div>
                <ChevronRight size={16} color="var(--text3)"/>
              </button>
            ))}
          </div>

          {/* Logout */}
          <button
            onClick={logout}
            style={{
              width: "100%", display: "flex", alignItems: "center",
              justifyContent: "center", gap: "0.5rem",
              padding: "0.875rem",
              background: "var(--error-bg)",
              border: "1px solid rgba(220,38,38,0.2)",
              borderRadius: "var(--r-lg)",
              color: "var(--error)", fontWeight: 600, fontSize: "0.875rem",
              cursor: "pointer", transition: "all 0.2s",
              fontFamily: "var(--font-display)",
            }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(220,38,38,0.12)"}
            onMouseLeave={e => e.currentTarget.style.background = "var(--error-bg)"}
          >
            <LogOut size={16}/> Sign Out
          </button>
        </div>

        <BottomNav active="profile" />
      </div>
    </>
  );
};

export default UserProfile;
