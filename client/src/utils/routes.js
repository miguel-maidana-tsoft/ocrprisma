// Route definitions and navigation utilities
export const routes = {
  LOGIN: "/login",
  DASHBOARD: "/dashboard",
  SERVICE_DETAIL: "/service/:serviceId",
  OCR_UPLOAD: "/service/:serviceId/upload",
  PAYMENT_CONFIRM: "/service/:serviceId/confirm",
  PAYMENT_SUCCESS: "/service/:serviceId/success",
  HOME: "/",
};

// Generate dynamic routes
export const generateRoute = {
  serviceDetail: (serviceId) => `/service/${serviceId}`,
  ocrUpload: (serviceId) => `/service/${serviceId}/upload`,
  paymentConfirm: (serviceId) => `/service/${serviceId}/confirm`,
  paymentSuccess: (serviceId) => `/service/${serviceId}/success`,
};

// Navigation helpers
export const navigateToService = (navigate, serviceId) => {
  navigate(generateRoute.serviceDetail(serviceId));
};

export const navigateToOCR = (navigate, serviceId) => {
  navigate(generateRoute.ocrUpload(serviceId));
};

export const navigateToConfirm = (navigate, serviceId) => {
  navigate(generateRoute.paymentConfirm(serviceId));
};

export const navigateToSuccess = (navigate, serviceId) => {
  navigate(generateRoute.paymentSuccess(serviceId));
};

export default routes;
