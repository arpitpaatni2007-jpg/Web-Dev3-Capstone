import { useState } from 'react';
import { X } from 'lucide-react';

const SkillInput = ({ value = [], onChange, placeholder = 'Type a skill and press Enter' }) => {
  const [text, setText] = useState('');

  const add = () => {
    const skill = text.trim().replace(/,$/, '');
    if (skill && !value.some((s) => s.toLowerCase() === skill.toLowerCase())) {
      onChange([...value, skill]);
    }
    setText('');
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      add();
    }
  };

  return (
    <div className="input flex min-h-[46px] flex-wrap items-center gap-2 py-2">
      {value.map((skill) => (
        <span key={skill} className="inline-flex items-center gap-1 rounded-full bg-orbit-light px-2.5 py-1 text-xs font-semibold text-orbit">
          {skill}
          <button type="button" onClick={() => onChange(value.filter((s) => s !== skill))} aria-label={`Remove ${skill}`}>
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={add}
        placeholder={value.length ? '' : placeholder}
        className="min-w-[140px] flex-1 border-none bg-transparent text-[15px] outline-none"
      />
    </div>
  );
};

export default SkillInput;
