import React from 'react';
import { useProject, MOCK_USERS_DB } from '../context/ProjectContext';

export default function MemberSelect({
  value = '',
  onChange,
  placeholder = '-- Select Member --',
  extraOptions = [],
  disabled = false,
  className = 'w-full bg-[#f8fafc] border border-slate-300 rounded px-3 py-2 text-sm text-slate-800 font-medium focus:ring-2 focus:ring-[#00008f] focus:outline-none'
}) {
  const { users } = useProject();
  const memberList = users && users.length > 0 ? users : MOCK_USERS_DB;

  const isKnownMember = memberList.some((u) => u.name === value);
  const isExtra = extraOptions.includes(value);
  const showCustomFallback = Boolean(value) && !isKnownMember && !isExtra;

  return (
    <select
      value={value || ''}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      className={className}
    >
      <option value="">{placeholder}</option>

      {showCustomFallback && <option value={value}>{value}</option>}

      {extraOptions.length > 0 && (
        <optgroup label="Teams & Groups">
          {extraOptions.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </optgroup>
      )}

      <optgroup label="Company Team Members">
        {memberList.map((u) => (
          <option key={u.id} value={u.name}>
            {u.name} {u.employeeId ? `(#${u.employeeId} • ${u.roleLabel})` : `(${u.roleLabel})`}
          </option>
        ))}
      </optgroup>
    </select>
  );
}
