import React, { useState } from "react";
import { CheckCheck, Copy } from "lucide-react";

interface CopyButtonProps {
  text: string;
}

export const CopyButton: React.FC<CopyButtonProps> = ({ text }) => {
  const [copied, setCopied] = useState(false);
  const handle = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <button className={`copy-btn ${copied ? "copied" : ""}`} onClick={handle}>
      {copied ? <CheckCheck size={12} /> : <Copy size={12} />}
    </button>
  );
};
