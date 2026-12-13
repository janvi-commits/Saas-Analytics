import api from "./api";

export interface UserProfile {
  _id: string;
  name: string;
  email: string;
  role: "admin" | "user";
  company: string;
}

export const getMyProfile = async () => {
  const response = await api.get("/profile/me");
  return response.data;
};

export const updateMyProfile = async (name: string) => {
  const response = await api.put("/profile/me", { name });
  return response.data;
};

export const changeMyPassword = async (
  currentPassword: string,
  newPassword: string
) => {
  const response = await api.put("/profile/change-password", {
    currentPassword,
    newPassword,
  });

  return response.data;
};