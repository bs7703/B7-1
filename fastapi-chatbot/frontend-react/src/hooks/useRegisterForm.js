import { useEffect, useRef, useState } from "react";
import { register } from "../api/auth.js";

function passwordConfirmError({ password, passwordConfirm }) {
  if (!passwordConfirm) return "비밀번호 확인을 입력해 주세요.";
  if (password !== passwordConfirm) return "비밀번호가 일치하지 않습니다.";
  return "";
}

export default function useRegisterForm({ onSuccess }) {
  const [values, setValues] = useState({
    username: "",
    password: "",
    passwordConfirm: "",
  });
  const [errors, setErrors] = useState({});
  const [requestError, setRequestError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmTouched, setConfirmTouched] = useState(false);
  const isPasswordMatch =
    Boolean(values.passwordConfirm) &&
    values.password === values.passwordConfirm;
  const submittingRef = useRef(false);
  const activeRef = useRef(false);
  const focusUsernameRef = useRef(null);

  useEffect(() => {
    if (!isSubmitting && focusUsernameRef.current) {
      focusUsernameRef.current.elements.namedItem("username").focus();
      focusUsernameRef.current = null;
    }
  }, [isSubmitting]);

  useEffect(() => {
    activeRef.current = true;
    return () => {
      activeRef.current = false;
    };
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    const nextValues = { ...values, [name]: value };

    setValues(nextValues);
    setErrors((current) => ({
      ...current,
      [name]: "",
      ...(name === "password" || name === "passwordConfirm"
        ? {
            passwordConfirm: confirmTouched
              ? passwordConfirmError(nextValues)
              : "",
          }
        : {}),
    }));
    setRequestError("");
  }

  function handleConfirmBlur() {
    if (submittingRef.current) return;
    setConfirmTouched(true);
    setErrors((current) => ({
      ...current,
      passwordConfirm: passwordConfirmError(values),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submittingRef.current) return;
    const form = event.currentTarget;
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

    const confirmError = passwordConfirmError(values);
    if (confirmError) nextErrors.passwordConfirm = confirmError;

    setConfirmTouched(true);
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
      const user = await register({
        username: values.username,
        password: values.password,
      });
      if (!activeRef.current) return;
      setValues((current) => ({
        ...current,
        password: "",
        passwordConfirm: "",
      }));
      setConfirmTouched(false);
      onSuccess(user);
    } catch (error) {
      if (!activeRef.current) return;
      if (error.code === "USERNAME_EXISTS") {
        setErrors({ username: error.message });
        // 비활성화가 해제되는 다음 렌더링 이후 포커스를 이동합니다.
        focusUsernameRef.current = form;
      } else {
        setRequestError(
          error.message || "회원가입에 실패했습니다. 다시 시도해 주세요.",
        );
      }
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
    isPasswordMatch,
    handleChange,
    handleConfirmBlur,
    handleSubmit,
  };
}
