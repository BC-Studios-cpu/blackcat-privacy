import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "@/components/Layout";
import { RoleGuard } from "@/components/common";
import Dashboard from "@/pages/Dashboard";
import Patienten from "@/pages/Patienten";
import PatientDetail from "@/pages/PatientDetail";
import Verordnungen from "@/pages/Verordnungen";
import VerordnungDetail from "@/pages/VerordnungDetail";
import VerordnungForm from "@/pages/VerordnungForm";
import Kalender from "@/pages/Kalender";
import Dokumentation from "@/pages/Dokumentation";
import Abrechnung from "@/pages/Abrechnung";
import Auswertungen from "@/pages/Auswertungen";
import Einstellungen from "@/pages/Einstellungen";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="patienten" element={<RoleGuard bereich="patienten"><Patienten /></RoleGuard>} />
        <Route path="patienten/:id" element={<RoleGuard bereich="patienten"><PatientDetail /></RoleGuard>} />
        <Route path="verordnungen" element={<RoleGuard bereich="verordnungen"><Verordnungen /></RoleGuard>} />
        <Route path="verordnungen/neu" element={<RoleGuard bereich="verordnungen"><VerordnungForm /></RoleGuard>} />
        <Route path="verordnungen/:id" element={<RoleGuard bereich="verordnungen"><VerordnungDetail /></RoleGuard>} />
        <Route path="verordnungen/:id/bearbeiten" element={<RoleGuard bereich="verordnungen"><VerordnungForm /></RoleGuard>} />
        <Route path="kalender" element={<RoleGuard bereich="kalender"><Kalender /></RoleGuard>} />
        <Route path="dokumentation" element={<RoleGuard bereich="dokumentation"><Dokumentation /></RoleGuard>} />
        <Route path="abrechnung" element={<RoleGuard bereich="abrechnung"><Abrechnung /></RoleGuard>} />
        <Route path="auswertungen" element={<RoleGuard bereich="auswertungen"><Auswertungen /></RoleGuard>} />
        <Route path="einstellungen" element={<RoleGuard bereich="einstellungen"><Einstellungen /></RoleGuard>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
