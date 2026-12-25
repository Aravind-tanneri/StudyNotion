import React, { Suspense, lazy } from 'react'
import { Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Navbar from './components/common/Navbar'
import Home from './pages/Home'
import PrivateRoute from './components/core/Auth/PrivateRoute'
import { ACCOUNT_TYPE } from "./utils/constants";
import { useSelector } from 'react-redux'
import Footer from "./components/common/Footer"
import TopPromoBanner from './components/common/TopPromoBanner'

const Login = lazy(() => import('./pages/Login'))
const Signup = lazy(() => import('./pages/Signup'))
const VerifyEmail = lazy(() => import('./pages/VerifyEmail'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const MyProfile = lazy(() => import('./components/core/Dashboard/MyProfile'))
const Settings = lazy(() => import('./components/core/Dashboard/Settings/index'))
const AddCourse = lazy(() => import('./components/core/Dashboard/AddCourse'))
const MyCourses = lazy(() => import('./components/core/Dashboard/MyCourses'))
const EnrolledCourses = lazy(() => import('./components/core/Dashboard/EnrolledCourses'))
const CourseDetails = lazy(() => import("./pages/CourseDetails"))
const EditCourse = lazy(() => import("./components/core/Dashboard/EditCourse"))
const ViewCourse = lazy(() => import("./pages/ViewCourse"))
const VideoDetails = lazy(() => import("./components/core/ViewCourse/VideoDetails"))
const CourseLauncher = lazy(() => import("./components/core/ViewCourse/CourseLauncher"))
const Instructor = lazy(() => import("./components/core/Dashboard/Instructor"))
const About = lazy(() => import("./pages/About"))
const Contact = lazy(() => import('./pages/Contact'))
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'))
const UpdatePassword = lazy(() => import("./pages/UpdatePassword"))
const Cart = lazy(() => import("./components/core/Dashboard/Cart"))
const Checkout = lazy(() => import("./components/core/Dashboard/Checkout"))
const PurchaseHistory = lazy(() => import("./components/core/Dashboard/PurchaseHistory"))
const DashboardCoursesRedirect = lazy(() => import("./components/core/Dashboard/DashboardCoursesRedirect"))
const Catalog = lazy(() => import('./pages/Catalog'))


const App = () => {
  
  const { user } = useSelector((state) => state.profile);
  const location = useLocation();
  const promoHidden = ["/dashboard", "/view-course"].some((route) => location.pathname.includes(route));
  return (
    <div className="w-screen min-h-screen bg-richblack-900 flex flex-col font-inter">
      <header className="fixed top-0 left-0 right-0 z-[1000]">
        <TopPromoBanner/>
        <Navbar /> 
      </header>

      <main className={`flex-1 ${promoHidden ? "" : "pt-[5.75rem]"}`}>
        <Suspense
          fallback={
            <div className="grid min-h-[calc(100vh-3.5rem)] place-items-center">
              <div className="spinner"></div>
            </div>
          }
        >
        <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/courses/:courseId" element={<CourseDetails />} />
        <Route path="/about" element={<About/>}/>
        <Route path="/contact" element={<Contact/>}/>
        <Route path="/forgot-password" element={<ForgotPassword/>} />
        <Route path="/update-password/:token" element={<UpdatePassword />} />
        <Route path="/catalog" element={<Navigate to="/catalog/web-development" replace />} />
        <Route path="/catalog/:catalogName" element={<Catalog/>} />

        {/* Protected Dashboard Routes */}
        <Route 
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        >
          <Route path="/dashboard" element={<Navigate to="/dashboard/my-profile" />} />
          <Route path="/dashboard/my-profile" element={<MyProfile />} />
          <Route path="/dashboard/settings" element={<Settings />} />
          <Route path="/dashboard/enrolled-courses" element={<EnrolledCourses/>} />
          <Route path="/dashboard/add-course" element={<AddCourse />} />
          <Route path="dashboard/edit-course/:courseId" element={<EditCourse />} />
          <Route path="/dashboard/my-courses" element={<MyCourses/>}/>
          <Route path="/dashboard/cart" element={<Cart />} />
          <Route path="/dashboard/checkout" element={<Checkout />} />
          <Route path="/dashboard/purchase-history" element={<PurchaseHistory />} />
          <Route path="/dashboard/courses" element={<DashboardCoursesRedirect />} />
          <Route element={<ViewCourse />}>
            {user?.accountType === ACCOUNT_TYPE.STUDENT && (
              <>
                <Route path="view-course/:courseId" element={<CourseLauncher />} />
                <Route 
                  path="view-course/:courseId/section/:sectionId/sub-section/:subSectionId" 
                  element={<VideoDetails />} 
                />
              </>
            )}
          </Route>
          {user?.accountType === ACCOUNT_TYPE.INSTRUCTOR ||
            user?.accountType === ACCOUNT_TYPE.ADMIN ? (
            <>
              <Route path="/dashboard/instructor" element={<Instructor />} />
            </>
          ) : null}
        </Route>
      </Routes>
        </Suspense>
      </main>

      <Footer/>
          

      <Toaster /> 
    </div>
  )
}

export default App