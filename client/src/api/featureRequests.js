import api from "./axios";

// POST /feature-requests  ->  { featureRequest: {...} }
export const createFeatureRequest = (data) =>
  api.post("/feature-requests", data).then((res) => res.data.featureRequest);

// GET /feature-requests/mine  ->  { count, featureRequests: [...] }
export const getMyFeatureRequests = () =>
  api.get("/feature-requests/mine").then((res) => res.data.featureRequests);
