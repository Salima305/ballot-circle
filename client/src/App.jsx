import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Login from "./pages/auth/Login";
import StudentDashboard from "./pages/student/StudentDashboard";
import TeacherDashboard from "./pages/teacher/TeacherDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import StudentActivation from "./pages/auth/StudentActivation";
import ForgotPassword from "./pages/auth/ForgotPassword";
import VerifyOTP from "./pages/auth/VerifyOTP";
import ResetPassword from "./pages/auth/ResetPassword";
import TeacherRegister from "./pages/auth/TeacherRegister";
import ElectionDetails from "./pages/teacher/ElectionDetails";
import EditElection from "./pages/teacher/EditElection";
import TeacherElections from "./pages/teacher/TeacherElections";
import CreateElection from "./pages/teacher/CreateElection";
import TeacherStudents from "./pages/teacher/TeacherStudents";
import CreateStudent from "./pages/teacher/CreateStudent";
import StudentDetails from "./pages/teacher/StudentDetails";
import TeacherProfile from "./pages/teacher/TeacherProfile";
import GuestRoute from "./components/GuestRoute";
import TeacherNominees from "./pages/teacher/TeacherNominees";
import StudentElectionDetails from "./pages/student/StudentElectionDetails";
import StudentElections from "./pages/student/StudentElections";
import StudentCandidacy from "./pages/student/StudentCandidacy";
import StudentSupportRequests from "./pages/student/StudentSupportRequests";

import StudentAnnouncements from "./pages/student/StudentAnnouncements";
import TeacherAnnouncements from "./pages/teacher/TeacherAnnouncements";
import StudentProfile from "./pages/student/StudentProfile";
import KioskPortal from "./pages/kiosk/KioskPortal";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" />} />

      <Route
        path="/login"
        element={
          <GuestRoute>
            <Login />
          </GuestRoute>
        }
      />
      <Route path="/activate" element={<StudentActivation />} />
      <Route
        path="/forgot-password"
        element={
          <GuestRoute>
            <ForgotPassword />
          </GuestRoute>
        }
      />

      <Route
        path="/verify-otp"
        element={
          <GuestRoute>
            <VerifyOTP />
          </GuestRoute>
        }
      />

      <Route
        path="/reset-password"
        element={
          <GuestRoute>
            <ResetPassword />
          </GuestRoute>
        }
      />
      <Route
        path="/register"
        element={
          <GuestRoute>
            <TeacherRegister />
          </GuestRoute>
        }
      />

      <Route
        path="/student/dashboard"
        element={
          <ProtectedRoute>
            <StudentDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/elections"
        element={
          <ProtectedRoute>
            <StudentElections />
          </ProtectedRoute>
        }
      />

      <Route
        path="/student/elections/:id"
        element={
          <ProtectedRoute>
            <StudentElectionDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/candidacy"
        element={
          <ProtectedRoute>
            <StudentCandidacy />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/support-requests"
        element={
          <ProtectedRoute>
            <StudentSupportRequests />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/announcements"
        element={
          <ProtectedRoute>
            <StudentAnnouncements />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/profile"
        element={
          <ProtectedRoute>
            <StudentProfile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/teacher/dashboard"
        element={
          <ProtectedRoute>
            <TeacherDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/teacher/elections"
        element={
          <ProtectedRoute>
            <TeacherElections />
          </ProtectedRoute>
        }
      />

      <Route
        path="/teacher/elections/:id"
        element={
          <ProtectedRoute>
            <ElectionDetails />
          </ProtectedRoute>
        }
      />

      <Route
        path="/teacher/elections/:id/edit"
        element={
          <ProtectedRoute>
            <EditElection />
          </ProtectedRoute>
        }
      />

      <Route
        path="/teacher/elections/create"
        element={
          <ProtectedRoute>
            <CreateElection />
          </ProtectedRoute>
        }
      />

      <Route
        path="/teacher/students"
        element={
          <ProtectedRoute>
            <TeacherStudents />
          </ProtectedRoute>
        }
      />

      <Route
        path="/teacher/students/create"
        element={
          <ProtectedRoute>
            <CreateStudent />
          </ProtectedRoute>
        }
      />

      <Route
        path="/teacher/students/:id"
        element={
          <ProtectedRoute>
            <StudentDetails />
          </ProtectedRoute>
        }
      />

      <Route
        path="/teacher/profile"
        element={
          <ProtectedRoute>
            <TeacherProfile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/teacher/nominees"
        element={
          <ProtectedRoute>
            <TeacherNominees />
          </ProtectedRoute>
        }
      />
      <Route
        path="/teacher/announcements"
        element={
          <ProtectedRoute>
            <TeacherAnnouncements />
          </ProtectedRoute>
        }
      />
      <Route
        path="/kiosk"
        element={
          <ProtectedRoute allowedRoles={["Teacher"]}>
            <KioskPortal />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;
