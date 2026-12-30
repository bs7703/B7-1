import { useEffect, useRef, useState } from "react";
import { logout } from "../api/auth.js";

export default function useLogout({ onSuccess }) {
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const pendingRef = useRef(false);
  const activeRef = useRef(false);

  useEffect(() => {
    activeRef.current = true;
    return () => {
      activeRef.current = false;
    };
  }, []);

  async function handleLogout() {
    if (pendingRef.current) return;
    pendingRef.current = true;
    setIsLoggingOut(true);
    setLogoutError("");

    try {
      await logout();
      if (activeRef.current) onSuccess();
    } catch (error) {
      if (activeRef.current) {
        setLogoutError(
          error.message || "로그아웃에 실패했습니다. 다시 시도해 주세요.",
        );
      }
    } finally {
      pendingRef.current = false;
      if (activeRef.current) setIsLoggingOut(false);
    }
  }

  return { handleLogout, isLoggingOut, logoutError };
}
