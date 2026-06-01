import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ size = "md" }: { size?: "sm" | "md" | "lg" }) => {
  const sizeClasses = {
    sm: "h-5 w-5",
    md: "h-8 w-8",
    lg: "h-12 w-12",
  };
  return <Loader2 className={`${sizeClasses[size]} animate-spin text-primary`} />;
};

export default LoadingSpinner;
