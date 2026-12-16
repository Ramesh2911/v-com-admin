import api from './client';

export const authApi = {
  login: (data) => api.post('/auth/login', data),
  logout: (data) => api.post('/auth/logout', data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  changePassword: (data) => api.post('/auth/change-password', data),
  me: () => api.get('/me'),
  updateProfile: (data) => api.put('/me', data),
};

export const dashboardApi = {
  get: (params) => api.get('/admin/dashboard', { params }),
};

export const customersApi = {
  list: (params) => api.get('/admin/customers', { params }),
  get: (id) => api.get(`/admin/customers/${id}`),
  setStatus: (id, status) => api.patch(`/admin/customers/${id}/status`, { status }),
};

export const vendorsApi = {
  list: (params) => api.get('/admin/vendors', { params }),
  stats: () => api.get('/admin/vendors/stats'),
  get: (id) => api.get(`/admin/vendors/${id}`),
  create: (data) => api.post('/admin/vendors', data),
  update: (id, data) => api.put(`/admin/vendors/${id}`, data),
  approve: (id) => api.post(`/admin/vendors/${id}/approve`),
  reject: (id, reason) => api.post(`/admin/vendors/${id}/reject`, { reason }),
  blacklist: (id) => api.post(`/admin/vendors/${id}/blacklist`),
  unblacklist: (id) => api.post(`/admin/vendors/${id}/unblacklist`),
  markDefault: (id) => api.post(`/admin/vendors/${id}/default`),
  setStatus: (id, status) => api.patch(`/admin/vendors/${id}/status`, { status }),
  assignments: (id) => api.get(`/admin/vendors/${id}/assignments`),
  technicians: (id) => api.get(`/admin/vendors/${id}/technicians`),
};

export const requestsApi = {
  list: (params) => api.get('/admin/requests', { params }),
  stats: () => api.get('/admin/requests/stats'),
  get: (id) => api.get(`/admin/requests/${id}`),
  create: (data) => api.post('/admin/requests', data),
  assign: (id, data) => api.post(`/admin/requests/${id}/assign`, data),
  setStatus: (id, data) => api.patch(`/admin/requests/${id}/status`, data),
  close: (id, note) => api.post(`/admin/requests/${id}/close`, { note }),
  escalate: (id, note) => api.post(`/admin/requests/${id}/escalate`, { note }),
  remove: (id) => api.delete(`/admin/requests/${id}`),
};

export const quotationsApi = {
  list: (params) => api.get('/admin/quotations', { params }),
  get: (id) => api.get(`/admin/quotations/${id}`),
  review: (id, data) => api.post(`/admin/quotations/${id}/review`, data),
  create: (data) => api.post('/admin/quotations', data),
  // site-visit estimate: apply markup % and send to customer (pending_admin → pending_customer)
  markup: (id, data) => api.post(`/admin/quotations/${id}/markup`, data),
};

export const jobsApi = {
  list: (params) => api.get('/admin/jobs', { params }),
  stats: () => api.get('/admin/jobs/stats'),
  get: (id) => api.get(`/admin/jobs/${id}`),
  setStage: (id, data) => api.patch(`/admin/jobs/${id}/stage`, data),
  create: (data) => api.post('/admin/jobs', data),
};

export const sosApi = {
  list: (params) => api.get('/admin/sos', { params }),
  stats: () => api.get('/admin/sos/stats'),
  get: (id) => api.get(`/admin/sos/${id}`),
  setStatus: (id, data) => api.post(`/admin/sos/${id}/status`, data),
  // Department toll-free contacts
  deptContacts: () => api.get('/admin/sos/department-contacts'),
  createDeptContact: (data) => api.post('/admin/sos/department-contacts', data),
  updateDeptContact: (id, data) => api.put(`/admin/sos/department-contacts/${id}`, data),
  deleteDeptContact: (id) => api.delete(`/admin/sos/department-contacts/${id}`),
};

export const servicesApi = {
  modules: () => api.get('/admin/services/modules'),
  createModule: (data) => api.post('/admin/services/modules', data),
  updateModule: (id, data) => api.put(`/admin/services/modules/${id}`, data),
  deleteModule: (id) => api.delete(`/admin/services/modules/${id}`),
  categories: (params) => api.get('/admin/services/categories', { params }),
  createCategory: (data) => api.post('/admin/services/categories', data),
  updateCategory: (id, data) => api.put(`/admin/services/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/admin/services/categories/${id}`),
};

export const offersApi = {
  offers: (params) => api.get('/admin/offers', { params }),
  createOffer: (data) => api.post('/admin/offers', data),
  updateOffer: (id, data) => api.put(`/admin/offers/${id}`, data),
  deleteOffer: (id) => api.delete(`/admin/offers/${id}`),
  coupons: (params) => api.get('/admin/coupons', { params }),
  createCoupon: (data) => api.post('/admin/coupons', data),
  updateCoupon: (id, data) => api.put(`/admin/coupons/${id}`, data),
  deleteCoupon: (id) => api.delete(`/admin/coupons/${id}`),
  // Offer category masters (customer filter pills — slug id, image multipart)
  categories: (params) => api.get('/admin/offers/categories', { params }),
  createCategory: (data) => api.post('/admin/offers/categories', data),
  updateCategory: (id, data) => api.put(`/admin/offers/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/admin/offers/categories/${id}`),
  // Offer item departments (customer item filter)
  departments: () => api.get('/admin/offers/departments'),
  createDepartment: (data) => api.post('/admin/offers/departments', data),
  updateDepartment: (id, data) => api.put(`/admin/offers/departments/${id}`, data),
  deleteDepartment: (id) => api.delete(`/admin/offers/departments/${id}`),
};

export const bannersApi = {
  list: () => api.get('/admin/banners'),
  create: (data) => api.post('/admin/banners', data),
  update: (id, data) => api.put(`/admin/banners/${id}`, data),
  remove: (id) => api.delete(`/admin/banners/${id}`),
};

export const eventsAdminApi = {
  list: (params) => api.get('/admin/events', { params }),
  create: (data) => api.post('/admin/events', data),
  update: (id, data) => api.put(`/admin/events/${id}`, data),
  remove: (id) => api.delete(`/admin/events/${id}`),
};

export const payoutsApi = {
  list: (params) => api.get('/admin/payouts', { params }),
  summary: () => api.get('/admin/payouts/summary'),
  create: (data) => api.post('/admin/payouts', data),
  process: (id) => api.patch(`/admin/payouts/${id}/status`, { status: 'processed' }),
  exportCsv: () => api.get('/admin/payouts/export', { responseType: 'blob' }),
};

export const reviewsApi = {
  list: (params) => api.get('/admin/reviews', { params }),
  setStatus: (id, status) => api.patch(`/admin/reviews/${id}`, { status }),
  remove: (id) => api.delete(`/admin/reviews/${id}`),
};

export const propertiesApi = {
  list: (params) => api.get('/admin/properties', { params }),
  get: (id) => api.get(`/admin/properties/${id}`),
  create: (data) => api.post('/admin/properties', data),
  update: (id, data) => api.put(`/admin/properties/${id}`, data),
  remove: (id) => api.delete(`/admin/properties/${id}`),
  removeMedia: (mediaId) => api.delete(`/admin/properties/media/${mediaId}`),
  stats: () => api.get('/admin/properties/stats'),
  builders: () => api.get('/admin/properties/builders'),
  createBuilder: (data) => api.post('/admin/properties/builders', data),
  updateBuilder: (id, data) => api.put(`/admin/properties/builders/${id}`, data),
  deleteBuilder: (id) => api.delete(`/admin/properties/builders/${id}`),
  projects: (params) => api.get('/admin/properties/projects', { params }),
  createProject: (data) => api.post('/admin/properties/projects', data),
  updateProject: (id, data) => api.put(`/admin/properties/projects/${id}`, data),
  deleteProject: (id) => api.delete(`/admin/properties/projects/${id}`),
  areas: () => api.get('/admin/properties/areas'),
  createArea: (data) => api.post('/admin/properties/areas', data),
  updateArea: (id, data) => api.put(`/admin/properties/areas/${id}`, data),
  deleteArea: (id) => api.delete(`/admin/properties/areas/${id}`),
  enquiries: (params) => api.get('/admin/properties/enquiries/all', { params }),
  setEnquiryStatus: (id, data) => api.patch(`/admin/properties/enquiries/${id}/status`, data),
};

export const hrApi = {
  employees: (params) => api.get('/admin/hr/employees', { params }),
  createEmployee: (data) => api.post('/admin/hr/employees', data),
  updateEmployee: (id, data) => api.put(`/admin/hr/employees/${id}`, data),
  attendance: (params) => api.get('/admin/hr/attendance', { params }),
  markAttendance: (data) => api.post('/admin/hr/attendance', data),
  attendanceSummary: (params) => api.get('/admin/hr/attendance/summary', { params }),
  leaves: (params) => api.get('/admin/hr/leaves', { params }),
  reviewLeave: (id, data) => api.post(`/admin/hr/leaves/${id}/review`, data),
};

export const notificationsApi = {
  templates: () => api.get('/admin/notifications/templates'),
  updateTemplate: (id, data) => api.put(`/admin/notifications/templates/${id}`, data),
  recent: () => api.get('/admin/notifications/recent'),
  broadcast: (data) => api.post('/admin/notifications/broadcast', data),
};

export const reportsApi = {
  overview: () => api.get('/admin/reports/overview'),
  get: (type, params) => api.get(`/admin/reports/${type}`, { params }),
  csvUrl: (type) => `${api.defaults.baseURL}/admin/reports/${type}?format=csv`,
};

export const rolesApi = {
  list: () => api.get('/admin/roles'),
  create: (data) => api.post('/admin/roles', data),
  update: (id, data) => api.put(`/admin/roles/${id}`, data),
  remove: (id) => api.delete(`/admin/roles/${id}`),
};

export const staffApi = {
  list: (params) => api.get('/admin/staff', { params }),
  create: (data) => api.post('/admin/staff', data),
  update: (id, data) => api.put(`/admin/staff/${id}`, data),
  remove: (id) => api.delete(`/admin/staff/${id}`),
};

export const supportApi = {
  list: (params) => api.get('/admin/support', { params }),
  reply: (id, data) => api.post(`/admin/support/${id}/reply`, data),
  setStatus: (id, status) => api.patch(`/admin/support/${id}/status`, { status }),
};

export const auditApi = {
  list: (params) => api.get('/admin/audit', { params }),
};

export const settingsApi = {
  get: () => api.get('/admin/settings'),
  update: (settings) => api.put('/admin/settings', { settings }),
};

export const myNotificationsApi = {
  list: (params) => api.get('/customer/notifications', { params }),
  markRead: (ids) => api.post('/customer/notifications/read', { ids }),
  clear: () => api.delete('/customer/notifications'),
};

export const hotelApi = {
  stats: () => api.get('/admin/hotel/stats'),
  properties: (params) => api.get('/admin/hotel/properties', { params }),
  createProperty: (data) => api.post('/admin/hotel/properties', data),
  updateProperty: (id, data) => api.put(`/admin/hotel/properties/${id}`, data),
  deleteProperty: (id) => api.delete(`/admin/hotel/properties/${id}`),
  rooms: (params) => api.get('/admin/hotel/rooms', { params }),
  createRoom: (data) => api.post('/admin/hotel/rooms', data),
  updateRoom: (id, data) => api.put(`/admin/hotel/rooms/${id}`, data),
  deleteRoom: (id) => api.delete(`/admin/hotel/rooms/${id}`),
  reservations: (params) => api.get('/admin/hotel/reservations', { params }),
  reservation: (id) => api.get(`/admin/hotel/reservations/${id}`),
  setReservationStatus: (id, status) => api.patch(`/admin/hotel/reservations/${id}/status`, { status }),
  reviews: (params) => api.get('/admin/hotel/reviews', { params }),
  setReviewStatus: (id, status) => api.patch(`/admin/hotel/reviews/${id}/status`, { status }),
};

export const scrapApi = {
  stats: () => api.get('/admin/scrap/stats'),
  requests: (params) => api.get('/admin/scrap/requests', { params }),
  request: (id) => api.get(`/admin/scrap/requests/${id}`),
  assign: (id, buyerId) => api.patch(`/admin/scrap/requests/${id}/assign`, { buyer_id: buyerId }),
  setStatus: (id, data) => api.patch(`/admin/scrap/requests/${id}/status`, data),
  buyers: (params) => api.get('/admin/scrap/buyers', { params }),
  createBuyer: (data) => api.post('/admin/scrap/buyers', data),
  updateBuyer: (id, data) => api.put(`/admin/scrap/buyers/${id}`, data),
  deleteBuyer: (id) => api.delete(`/admin/scrap/buyers/${id}`),
  // Pickup slot masters (WEIGHT / PICKUP_TYPE / TIME_SLOT)
  pickupSlots: (type) => api.get('/admin/scrap/pickup-slots', { params: type ? { type } : {} }),
  createPickupSlot: (data) => api.post('/admin/scrap/pickup-slots', data),
  updatePickupSlot: (id, data) => api.patch(`/admin/scrap/pickup-slots/${id}`, data),
  deletePickupSlot: (id) => api.delete(`/admin/scrap/pickup-slots/${id}`),
  // Daily price card (per category, per kg)
  prices: (params) => api.get('/admin/scrap/prices', { params }),
  createPrice: (data) => api.post('/admin/scrap/prices', data),
  updatePrice: (id, data) => api.patch(`/admin/scrap/prices/${id}`, data),
  deletePrice: (id) => api.delete(`/admin/scrap/prices/${id}`),
};

export const wasteApi = {
  requests: (params) => api.get('/admin/waste/requests', { params }),
  request: (id) => api.get(`/admin/waste/requests/${id}`),
  assign: (id, vendorId) => api.patch(`/admin/waste/requests/${id}/assign`, { vendor_id: vendorId }),
  setStatus: (id, data) => api.patch(`/admin/waste/requests/${id}/status`, data),
  confirmAdvance: (id, status) => api.patch(`/admin/waste/advances/${id}`, { status }),
  comment: (id, body) => api.post(`/admin/waste/requests/${id}/comments`, { body }),
  // Price card master
  prices: (params) => api.get('/admin/waste/prices', { params }),
  createPrice: (data) => api.post('/admin/waste/prices', data),
  updatePrice: (id, data) => api.patch(`/admin/waste/prices/${id}`, data),
  deletePrice: (id) => api.delete(`/admin/waste/prices/${id}`),
};

export const admissionsApi = {
  categories: () => api.get('/admin/admissions/categories'),
  createCategory: (data) => api.post('/admin/admissions/categories', data),
  updateCategory: (id, data) => api.patch(`/admin/admissions/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/admin/admissions/categories/${id}`),
  instituteTypes: () => api.get('/admin/admissions/institute-types'),
  createInstituteType: (data) => api.post('/admin/admissions/institute-types', data),
  updateInstituteType: (id, data) => api.patch(`/admin/admissions/institute-types/${id}`, data),
  deleteInstituteType: (id) => api.delete(`/admin/admissions/institute-types/${id}`),
};

export const doctorsApi = {
  list: (params) => api.get('/admin/doctors', { params }),
  get: (id) => api.get(`/admin/doctors/${id}`),
  create: (data) => api.post('/admin/doctors', data),
  update: (id, data) => api.put(`/admin/doctors/${id}`, data),
  setStatus: (id, is_online) => api.patch(`/admin/doctors/${id}/status`, { is_online }),
  setAvailability: (id, data) => api.patch(`/admin/doctors/${id}/availability`, data),
  remove: (id) => api.delete(`/admin/doctors/${id}`),
  payments: (params) => api.get('/admin/doctors/payments', { params }),
};
