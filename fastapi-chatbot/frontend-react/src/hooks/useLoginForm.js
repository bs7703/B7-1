import { useEffect, useRef, useState } from "react";
import { login } from "../api/auth.js";

export default function useLoginForm({ onSuccess, initialUsername = "" }) {

  const [values, setValues] = useState({ username: initialUsername, password: "" });
  const [errors, setErrors] = useState({});
  const [requestError, setRequestError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const activeRef = useRef(false);

  useEffect(() => {
    activeRef.current = true;
    return () => {
      activeRef.current = false;
    };
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setRequestError("");
  }

  async function handleSubmit(event) {

    event.preventDefault();

    if (submittingRef.current) return;

    const nextErrors = {};

    if (!values.username) {
      nextErrors.username = "아이디를 입력해 주세요.";
    } else if (!/^[a-zA-Z0-9_]{3,30}$/.test(values.username)) {
      nextErrors.username =
        "아이디는 영문, 숫자, 밑줄(_)로 3~30자 입력해 주세요.";
    }

    const passwordLength = Array.from(values.password).length;

    if (!values.password) {
      nextErrors.password = "비밀번호를 입력해 주세요.";
    } else if (passwordLength < 8 || passwordLength > 128) {
      nextErrors.password = "비밀번호는 8~128자로 입력해 주세요.";
    }

    setErrors(nextErrors);
    setRequestError("");

    const firstInvalidField = Object.keys(nextErrors)[0];

    if (firstInvalidField) {
      event.currentTarget.elements.namedItem(firstInvalidField).focus();
      return;
    }

    submittingRef.current = true;

    setIsSubmitting(true);

    try {

      const user = await login(values);
      if (!activeRef.current) return;
      setValues((current) => ({ ...current, password: "" }));
      onSuccess(user);

    } catch (error) {

      if (!activeRef.current) return;
      setRequestError(
        error.message || "로그인에 실패했습니다. 다시 시도해 주세요.",
      );

    } finally {

      submittingRef.current = false;
      if (activeRef.current) setIsSubmitting(false);
      
    }
  }

  return {
    values,
    errors,
    requestError,
    isSubmitting,
    handleChange,
    handleSubmit,
  };
}
