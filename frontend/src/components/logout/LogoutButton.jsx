import { useMutation, useQueryClient } from "@tanstack/react-query";
import { logout } from "../../api/auth";

import LogoutIcon from "../icon/Logout";
import "./Logout.css";

export default function Logout() {
  const queryClient = useQueryClient();

  const logoutMutation = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["checkLogin"] }); // Trigger isLoggedIn erneut
      window.location.href = "/";
    },
    onError: (error) => {
      console.error("Fehler beim Logout:", error.message);
      window.location.href = "/";
    },
  });

  return (
    <button
      onClick={() => logoutMutation.mutate()}
      disabled={logoutMutation.isPending}
      className="logout-button"
    >
      <LogoutIcon/>
    </button>
  );
}
