import React from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  icon?: React.ReactNode;
  type?: string;
  showPasswordToggle?: boolean;
  autoComplete?: string;
}

const Input: React.FC<InputProps> = ({
  label,
  icon,
  type = 'text',
  showPasswordToggle = false,
  className,
  autoComplete,
  ...props
}) => {
  const [showPassword, setShowPassword] = React.useState(false);

  const inputType = type === 'password' && showPasswordToggle && showPassword ? 'text' : type;

  return (
    <div className="mb-6">
      {label && (
        <label htmlFor={props.id} className="block text-sm font-medium text-text-dark mb-2">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          type={inputType}
          className={`text-black w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-DEFAULT focus:ring-2 focus:ring-primary-DEFAULT/20 focus:bg-gray-100 transition-all duration-300 ${className}`}
          autoComplete={autoComplete}
          {...props}
        />
        {icon && (!showPasswordToggle || type !== 'password') && (
          <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5">
            {icon}
          </div>
        )}
        {showPasswordToggle && type === 'password' && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 focus:outline-none"
          >
            {showPassword ? <EyeOff /> : <Eye />}
          </button>
        )}
      </div>
    </div>
  );
};

export default Input;