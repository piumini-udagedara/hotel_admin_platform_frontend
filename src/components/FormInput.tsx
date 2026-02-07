import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

type BaseProps = {
  label: string;
  error?: string;
  helperText?: string;
  maxLength?: number;
  charCountWarnAt?: number;
  onErrorClear?: () => void;
};

type InputProps = BaseProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, "onChange"> & {
    as?: "input";
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  };

type TextareaProps = BaseProps &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "onChange"> & {
    as: "textarea";
    onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  };

type FormInputProps = InputProps | TextareaProps;

const FormInput = (props: FormInputProps) => {
  const {
    label,
    error,
    helperText,
    maxLength,
    charCountWarnAt,
    onErrorClear,
    as = "input",
    required,
    onChange,
    ...rest
  } = props;

  const value = typeof rest.value === "string" ? rest.value : "";
  const currentLength = value.length;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    if (onErrorClear && error) onErrorClear();
    (
      onChange as (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
      ) => void
    )(e);
  };

  return (
    <div className={`form-group ${error ? "has-error" : ""}`}>
      <label htmlFor={"id" in rest ? (rest as { id?: string }).id : undefined}>
        {label}
        {required && " *"}
      </label>

      {as === "textarea" ? (
        <textarea
          {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
          onChange={
            handleChange as (e: React.ChangeEvent<HTMLTextAreaElement>) => void
          }
          required={required}
        />
      ) : (
        <input
          {...(rest as InputHTMLAttributes<HTMLInputElement>)}
          onChange={
            handleChange as (e: React.ChangeEvent<HTMLInputElement>) => void
          }
          required={required}
        />
      )}

      {error && <span className="field-error">{error}</span>}
      {helperText && <small>{helperText}</small>}
      {maxLength && currentLength > 0 && (
        <small
          className={
            charCountWarnAt && currentLength > charCountWarnAt
              ? "char-count warn"
              : "char-count"
          }
        >
          {currentLength}/{maxLength}
        </small>
      )}
    </div>
  );
};

export default FormInput;
