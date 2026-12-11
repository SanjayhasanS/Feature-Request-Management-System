import api from "./axios";
// GET /admin/feature-requests?status=PENDING  ->  { count, featureRequests: [...] }
// Pass nothing (or "") to get every request.
export const getAllFeatureRequests = (status) =>
  api
    .get("/admin/feature-requests", { params: status ? { status } : {} })
    .then((res) => res.data.featureRequests);
// PATCH /admin/feature-requests/:id/status  ->  { featureRequest }
export const updateRequestStatus = (id, status) =>
  api
    .patch(`/admin/feature-requests/${id}/status`, { status })
    .then((res) => res.data.featureRequest);
// PATCH /admin/feature-requests/:id/visibility  ->  { featureRequest }
export const updateRequestVisibility = (id, isVisible) =>
  api
    .patch(`/admin/feature-requests/${id}/visibility`, { isVisible })
    .then((res) => res.data.featureRequest);