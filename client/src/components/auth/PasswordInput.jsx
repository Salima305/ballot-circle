import { useState } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { authInputClass } from "../../layouts/authStyles";

// A password field with a show / hide button. Each field keeps its own
// "visible" state, so revealing one field never reveals another.
function PasswordInput({
  id,
  value,
  onChange,
  placeholder,
  autoComplete = "current-password",
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        id={id}
        name={id}
        type={visible ? "text" : "password"}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={`${authInputClass} pr-11`}
      />
      <button
        type="button"
        onClick={() => setVisible((current) => !current)}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-gray-500 hover:text-[#06284d] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#06284d]/30"
      >
        {visible ? (
          <FiEyeOff className="h-4 w-4" />
        ) : (
          <FiEye className="h-4 w-4" />
        )}
      </button>
    </div>
  );
}

export default PasswordInput;
