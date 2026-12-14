import api from "./axios";


export const createFeatureRequest = (data) =>
  api.post("/feature-requests", data).then((res) => res.data.featureRequest);


export const getMyFeatureRequests = () =>
  api.get("/feature-requests/mine").then((res) => res.data.featureRequests);
