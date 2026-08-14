import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import { lazy, Suspense } from "react";
import { HelmetProvider } from "react-helmet-async";
const Exam = lazy(() => import("../pages/exam.jsx"));
import PrivateRoute from "../context/privateRoute.jsx";
import { ResellerAuthProvider } from "../context/ResellerAuthContext.jsx";
const NotFound = lazy(() => import("../pages/NotFound.jsx"));
// ── Eager (critical path) ──────────────────────────────────
const Login = lazy(() => import("../pages/login.jsx"));
const LandingPage = lazy(() => import("../pages/galaxy.jsx"));
const Signup = lazy(() => import("../pages/signup.jsx"));
const ForgotPassword = lazy(() => import("../pages/ForgotPassword.jsx"));

// ── Lazy (split bundles for faster initial load) ───────────
const Dashboard         = lazy(() => import("../pages/dashboard.jsx"));
const ReferralPage      = lazy(() => import("../pages/refferal.tsx"));
const AnalyticsPage     = lazy(() => import("../pages/analytics.jsx"));
const UserProfile       = lazy(() => import("../pages/profile.jsx"));
const SupportSection    = lazy(() => import("../pages/support.jsx"));
const AutoBuyPage       = lazy(() => import("../pages/autoBuy.jsx"));
const TransactionHistory= lazy(() => import("../pages/history.jsx"));
const BuyDataForm       = lazy(() => import("../pages/BuyDataForm.jsx"));
const Airtime           = lazy(() => import("../pages/airtime.jsx"));
const Cable             = lazy(() => import("../pages/cable.jsx"));
const Electricity       = lazy(() => import("../pages/electricity.jsx"));
const AccountCard       = lazy(() => import("../pages/accountCreation.jsx"));
const VirtualCardPage       = lazy(() => import("../pages/virtualCard.jsx"));
const CreateVirtualCardPage = lazy(() => import("../pages/createVirtualCard.jsx"));
const ClaimStreakPage = lazy(() => import("../pages/claimStreak.jsx"));
const PaystackForm      = lazy(() => import("../pages/paystackForm.jsx"));
const UpdatePinPage      = lazy(() => import("../pages/pinUpdate.jsx"));
const ChangePasswordPage = lazy(() => import("../pages/changePassword.jsx"));
const NotificationsPage = lazy(() => import("../pages/notifications.jsx"));
const GalaxyContactPage = lazy(() => import("../pages/contact.jsx"));
// ── Marketing / info pages ──────────────────────────────────
const PricingPage       = lazy(() => import("../pages/PricingPage"));
const ResellerPage      = lazy(() => import("../pages/ResellerPage"));

// ── Reseller Portal ─────────────────────────────────────────
const ResellerDashboard = lazy(() => import("../pages/ResellerDashboard.jsx"));

// ── Developer Docs ───────────────────────────────────────────
const DeveloperDocs     = lazy(() => import("../pages/DeveloperDocs.jsx"));

// ── Admin ────────────────────────────────────────────────────
const Admin                   = lazy(() => import("../pages/admin.jsx"));
const ModelDetail             = lazy(() => import("../admin/modelDetail.jsx"));
const NotificationCenter      = lazy(() => import("../pages/NotificationCenter.jsx"));
const NotificationPreferences = lazy(() => import("../pages/NotificationPreferences.jsx"));
const AdminAnalytics          = lazy(() => import("../pages/AdminAnalytics.jsx"));
const AdminTransactions       = lazy(() => import("../pages/AdminTransactions.jsx"));
const AdminUsers = lazy(() => import("../pages/AdminUsers.jsx"));
const AdminPromotions       = lazy(() => import("../pages/AdminPromotions.jsx"));
const AdminPurchases        = lazy(() => import("../admin/PurchasesDashboard.jsx"));
const GiveawayManagement      = lazy(() => import("../admin/giveaway/GiveawayManagement.jsx"));

// ── App pages ────────────────────────────────────────────────
const GiveawayPage            = lazy(() => import("../pages/giveaway.jsx"));

// ── Legal & Info pages ───────────────────────────────────────
const PrivacyPolicy     = lazy(() => import("../pages/PrivacyPolicy.jsx"));
const TermsOfService    = lazy(() => import("../pages/TermsOfService.jsx"));
const RefundPolicy      = lazy(() => import("../pages/RefundPolicy.jsx"));

// ── Full-screen loading spinner ──────────────────────────────
const PageSpinner = () => (
  <div style={{
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "var(--bg, #FAFAFA)",
  }}>
    <div style={{
      width: 36, height: 36,
      border: "3px solid rgba(249,115,22,0.15)",
      borderTopColor: "#F97316",
      borderRadius: "50%",
      animation: "_spin 0.7s linear infinite",
    }}/>
    <style>{`@keyframes _spin { to { transform: rotate(360deg); } }`}</style>
  </div>
);

const MyRoute = () => (
  <HelmetProvider>
    <Router>
      <main>
        <Suspense fallback={<PageSpinner />}>
        <Routes>

          {/* ── Public ─────────────────────────────────────── */}
          <Route path="/"               element={<LandingPage />} />
          <Route path="/login"          element={<Login />} />
          <Route path="/accounts/create"element={<Signup />} />
          <Route path="/password-reset" element={<ForgotPassword />} />
          <Route path="*" element={<NotFound />} />
          <Route path="/reseller"       element={<ResellerPage />} />
          <Route path="/pricing"        element={<PricingPage />} />

          {/* ── Developer Documentation ─────────────────────── */}
          <Route path="/developers"     element={<DeveloperDocs />} />
          <Route path="/privacy"    element={<PrivacyPolicy />} />
          <Route path="/terms"      element={<TermsOfService />} />
          <Route path="/refund"     element={<RefundPolicy />} />

          <Route path="/docs"           element={<DeveloperDocs />} />

          {/* ── Reseller Portal (own auth context) ─────────── */}
          <Route path="/reseller/dashboard" element={
            <ResellerAuthProvider>
              <ResellerDashboard />
            </ResellerAuthProvider>
          } />

          {/* ── Authenticated user routes ────────────────────── */}
          <Route path="/app"            element={<PrivateRoute element={<Dashboard />}          allowedRoles={["user","admin"]} />} />
          
          <Route path="/exam" element={<PrivateRoute element={<Exam />} allowedRoles={["user","admin"]} />} />
          <Route path="/pin/update" element={<PrivateRoute element={<UpdatePinPage />} allowedRoles={["user","admin"]} />} />
          <Route path="/contacts"       element={<PrivateRoute element={<GalaxyContactPage />}  allowedRoles={["user","admin"]} />} />
          <Route path="/profile"        element={<PrivateRoute element={<UserProfile />}        allowedRoles={["user","admin"]} />} />
          <Route path="/support"        element={<PrivateRoute element={<SupportSection />}     allowedRoles={["user","admin"]} />} />
          <Route path="/electricity" element={<PrivateRoute element={<Electricity />} allowedRoles={["user","admin"]} />} />
          <Route path="/history"        element={<PrivateRoute element={<TransactionHistory />} allowedRoles={["user","admin"]} />} />
          <Route path="/auto-schedule"  element={<PrivateRoute element={<AutoBuyPage />}        allowedRoles={["user","admin"]} />} />
          <Route path="/data"           element={<PrivateRoute element={<BuyDataForm />}        allowedRoles={["user","admin"]} />} />
          <Route path="/airtime"        element={<PrivateRoute element={<Airtime />}            allowedRoles={["user","admin"]} />} />
          <Route path="/cable"          element={<PrivateRoute element={<Cable />}              allowedRoles={["user","admin"]} />} />
          <Route path="/account/generate" element={<PrivateRoute element={<AccountCard />}     allowedRoles={["user","admin"]} />} />
          <Route path="/cards" element={<PrivateRoute element={<VirtualCardPage />} allowedRoles={["user","admin"]} />} />
          <Route path="/cards/create" element={<PrivateRoute element={<CreateVirtualCardPage />} allowedRoles={["user","admin"]} />} />
          <Route path="/streak/claim" element={<PrivateRoute element={<ClaimStreakPage />} allowedRoles={["user","admin"]} />} />
          <Route path="/paystack"       element={<PrivateRoute element={<PaystackForm />}       allowedRoles={["user","admin"]} />} />
          <Route path="/notifications"  element={<PrivateRoute element={<NotificationsPage />} allowedRoles={["user","admin"]} />} />
          <Route path="/notifications/preferences" element={<PrivateRoute element={<NotificationPreferences />} allowedRoles={["user","admin"]} />} />
          <Route path="/refferal"       element={<PrivateRoute element={<ReferralPage />}       allowedRoles={["user","admin"]} />} />
          <Route path="/giveaway"       element={<PrivateRoute element={<GiveawayPage />}       allowedRoles={["user","admin"]} />} />
          <Route path="/analytics"      element={<PrivateRoute element={<AnalyticsPage />}      allowedRoles={["user","admin"]} />} />
          <Route path="/pin/update"        element={<PrivateRoute element={<UpdatePinPage />}       allowedRoles={["user","admin"]} />} />
          <Route path="/settings/change-password" element={<PrivateRoute element={<ChangePasswordPage />} allowedRoles={["user","admin"]} />} />

          {/* ── Admin only ───────────────────────────────────── */}
          {/* NOTE: specific /admin/* routes must come BEFORE /admin/:model */}
          <Route path="/admin"               element={<PrivateRoute element={<Admin />}               allowedRoles={["admin"]} />} />
          <Route path="/admin/notifications" element={<PrivateRoute element={<NotificationCenter />}  allowedRoles={["admin"]} />} />
          <Route path="/admin/analytics"     element={<PrivateRoute element={<AdminAnalytics />}      allowedRoles={["admin"]} />} />
          <Route path="/admin/Transaction"  element={<PrivateRoute element={<AdminTransactions />}   allowedRoles={["admin"]} />} />
          <Route path="/admin/User" element={<PrivateRoute element={<AdminUsers />} allowedRoles={["admin"]} />} />
          <Route path="/admin/Promotions"  element={<PrivateRoute element={<AdminPromotions />}    allowedRoles={["admin"]} />} />
          <Route path="/admin/Purchases"    element={<PrivateRoute element={<AdminPurchases />}     allowedRoles={["admin"]} />} />
          <Route path="/admin/giveaway"      element={<PrivateRoute element={<GiveawayManagement />}  allowedRoles={["admin"]} />} />
          <Route path="/admin/:model"        element={<PrivateRoute element={<ModelDetail />}         allowedRoles={["admin"]} />} />

        </Routes>
      </Suspense>
      </main>
    </Router>
  </HelmetProvider>
);

export default MyRoute;
