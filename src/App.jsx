import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { ToastProvider, PageLoader } from './components/ui';
import AdminLayout from './layouts/AdminLayout';
import Login from './pages/auth/Login';
import ForgotPassword from './pages/auth/ForgotPassword';
import Dashboard from './pages/dashboard/Dashboard';
import Customers from './pages/customers/Customers';
import Vendors from './pages/vendors/Vendors';
import VendorDetail from './pages/vendors/VendorDetail';
import Requests from './pages/requests/Requests';
import RequestDetail from './pages/requests/RequestDetail';
import Quotations from './pages/quotations/Quotations';
import Jobs from './pages/jobs/Jobs';
import SosTickets from './pages/sos/SosTickets';
import PropertyListings from './pages/properties/PropertyListings';
import PropertyForm from './pages/properties/PropertyForm';
import Builders from './pages/properties/Builders';
import Projects from './pages/properties/Projects';
import Areas from './pages/properties/Areas';
import PropertyEnquiries from './pages/properties/PropertyEnquiries';
import Hotels from './pages/hotels/Hotels';
import HotelRooms from './pages/hotels/HotelRooms';
import HotelReservations from './pages/hotels/HotelReservations';
import HotelReviews from './pages/hotels/HotelReviews';
import ScrapRequests from './pages/scrap/ScrapRequests';
import ScrapBuyers from './pages/scrap/ScrapBuyers';
import ScrapSlots from './pages/scrap/ScrapSlots';
import ScrapPrices from './pages/scrap/ScrapPrices';
import WasteRequests from './pages/waste/WasteRequests';
import WastePrices from './pages/waste/WastePrices';
import SosContacts from './pages/sos/SosContacts';
import Doctors from './pages/doctors/Doctors';
import Services from './pages/services/Services';
import Offers from './pages/offers/Offers';
import OfferMasters from './pages/offers/OfferMasters';
import AdmissionMasters from './pages/admissions/AdmissionMasters';
import Banners from './pages/banners/Banners';
import Events from './pages/events/Events';
import Payouts from './pages/payouts/Payouts';
import Reviews from './pages/reviews/Reviews';
import Employees from './pages/hr/Employees';
import Attendance from './pages/hr/Attendance';
import Leaves from './pages/hr/Leaves';
import NotificationsAdmin from './pages/notifications/NotificationsAdmin';
import Reports from './pages/reports/Reports';
import Roles from './pages/roles/Roles';
import Staff from './pages/staff/Staff';
import Support from './pages/support/Support';
import AuditLog from './pages/audit/AuditLog';
import Settings from './pages/settings/Settings';
import Profile from './pages/settings/Profile';
import NotFound from './pages/errors/NotFound';

function Guard({ perm, children }) {
  const { user, loading, can } = useAuth();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (perm && !can(perm)) {
    return (
      <div className="py-24 text-center">
        <p className="text-4xl font-display font-extrabold text-slate-200">403</p>
        <p className="text-slate-500 mt-2">You don't have permission to view this page.</p>
      </div>
    );
  }
  return children;
}

export default function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        <Route element={<AdminLayout />}>
          <Route index element={<Guard perm="dashboard.view"><Dashboard /></Guard>} />
          <Route path="customers" element={<Guard perm="customers.view"><Customers /></Guard>} />
          <Route path="vendors" element={<Guard perm="vendors.view"><Vendors /></Guard>} />
          <Route path="vendors/:id" element={<Guard perm="vendors.view"><VendorDetail /></Guard>} />
          <Route path="payouts" element={<Guard perm="payouts.view"><Payouts /></Guard>} />
          <Route path="requests" element={<Guard perm="requests.view"><Requests /></Guard>} />
          <Route path="requests/:id" element={<Guard perm="requests.view"><RequestDetail /></Guard>} />
          <Route path="quotations" element={<Guard perm="quotations.view"><Quotations /></Guard>} />
          <Route path="jobs" element={<Guard perm="jobs.view"><Jobs /></Guard>} />
          <Route path="sos" element={<Guard perm="sos.view"><SosTickets /></Guard>} />

          <Route path="properties" element={<Guard perm="properties.view"><PropertyListings /></Guard>} />
          <Route path="properties/new" element={<Guard perm="properties.manage"><PropertyForm /></Guard>} />
          <Route path="properties/:id/edit" element={<Guard perm="properties.manage"><PropertyForm /></Guard>} />
          <Route path="properties/builders" element={<Guard perm="properties.view"><Builders /></Guard>} />
          <Route path="properties/projects" element={<Guard perm="properties.view"><Projects /></Guard>} />
          <Route path="properties/areas" element={<Guard perm="properties.view"><Areas /></Guard>} />
          <Route path="properties/enquiries" element={<Guard perm="properties.enquiries"><PropertyEnquiries /></Guard>} />

<Route path="hotels" element={<Guard perm="hotel.view"><Hotels /></Guard>} />
<Route path="hotels/rooms" element={<Guard perm="hotel.view"><HotelRooms /></Guard>} />
<Route path="hotels/reservations" element={<Guard perm="hotel.view"><HotelReservations /></Guard>} />
          <Route path="hotels/reviews" element={<Guard perm="hotel.view"><HotelReviews /></Guard>} />

          <Route path="scrap" element={<Guard perm="scrap.view"><ScrapRequests /></Guard>} />
          <Route path="scrap/buyers" element={<Guard perm="scrap.view"><ScrapBuyers /></Guard>} />
          <Route path="scrap/slots" element={<Guard perm="scrap.view"><ScrapSlots /></Guard>} />
          <Route path="scrap/prices" element={<Guard perm="scrap.view"><ScrapPrices /></Guard>} />
          <Route path="waste" element={<Guard perm="waste.view"><WasteRequests /></Guard>} />
          <Route path="waste/prices" element={<Guard perm="waste.view"><WastePrices /></Guard>} />
          <Route path="sos/contacts" element={<Guard perm="sos.manage"><SosContacts /></Guard>} />
          <Route path="doctors" element={<Guard perm="doctors.view"><Doctors /></Guard>} />

          <Route path="admissions/categories" element={<Guard perm="hr.view"><AdmissionMasters mode="categories" /></Guard>} />
          <Route path="admissions/institute-types" element={<Guard perm="hr.view"><AdmissionMasters mode="types" /></Guard>} />

          <Route path="services" element={<Guard perm="services.view"><Services /></Guard>} />
          <Route path="offers" element={<Guard perm="offers.view"><Offers /></Guard>} />
          <Route path="offers/masters" element={<Guard perm="offers.view"><OfferMasters /></Guard>} />
          <Route path="banners" element={<Guard perm="banners.view"><Banners /></Guard>} />
          <Route path="events" element={<Guard perm="events.view"><Events /></Guard>} />
          <Route path="reviews" element={<Guard perm="reviews.view"><Reviews /></Guard>} />

          <Route path="hr" element={<Guard perm="hr.view"><Employees /></Guard>} />
          <Route path="hr/attendance" element={<Guard perm="hr.view"><Attendance /></Guard>} />
          <Route path="hr/leaves" element={<Guard perm="hr.view"><Leaves /></Guard>} />

          <Route path="notifications" element={<Guard perm="notifications.manage"><NotificationsAdmin /></Guard>} />
          <Route path="reports" element={<Guard perm="reports.view"><Reports /></Guard>} />
          <Route path="roles" element={<Guard perm="roles.manage"><Roles /></Guard>} />
          <Route path="staff" element={<Guard perm="staff.manage"><Staff /></Guard>} />
          <Route path="support" element={<Guard perm="support.manage"><Support /></Guard>} />
          <Route path="audit" element={<Guard perm="audit.view"><AuditLog /></Guard>} />
          <Route path="settings" element={<Guard perm="settings.manage"><Settings /></Guard>} />
          <Route path="profile" element={<Guard><Profile /></Guard>} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </ToastProvider>
  );
}
