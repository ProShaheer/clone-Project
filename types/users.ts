export type User = {
  id: number;
  name: string;
  email: string;
  role: "admin" | "member";
  status: "active" | "inactive";
  joinedAt: string; // Date string (ISO format)
};
