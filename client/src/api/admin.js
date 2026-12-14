import api from "./axios";

export const getAllFeatureRequests = (status) =>
  api
    .get("/admin/feature-requests", { params: status ? { status } : {} })
    .then((res) => res.data.featureRequests);

export const updateRequestStatus = (id, status) =>
  api
    .patch(`/admin/feature-requests/${id}/status`, { status })
    .then((res) => res.data.featureRequest);

export const updateRequestVisibility = (id, isVisible) =>
  api
    .patch(`/admin/feature-requests/${id}/visibility`, { isVisible })
    .then((res) => res.data.featureRequest);