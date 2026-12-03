import { useState } from "react";
import { X } from "lucide-react";

const TagInput = ({ value = [], onChange, placeholder = "Type and press Enter" }) => {
  const [text, setText] = useState("");

  const addTag = () => {
    const tag = text.trim().replace(/,$/, "");
    if (tag && !value.some((item) => item.toLowerCase() === tag.toLowerCase())) {
      onChange([...value, tag]);
    }
    setText("");
  };

  const handleKey = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag();
    } else if (e.key === "Backspace" && !text && value.length) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div className="input flex min-h-[44px] flex-wrap items-center gap-1.5 py-2">
      {value.map((tag) => (
        <span key={tag} className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">
          {tag}
          <button type="button" onClick={() => onChange(value.filter((item) => item !== tag))}>
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKey}
        onBlur={addTag}
        placeholder={value.length ? "" : placeholder}
        className="min-w-[120px] flex-1 bg-transparent text-sm outline-none"
      />
    </div>
  );
};

export default TagInput;
