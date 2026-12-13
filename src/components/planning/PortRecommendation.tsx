import React from 'react';
import { Check } from 'lucide-react';
import { PortOption } from '../../types';
import { StatusBadge } from '../common/StatusBadge';

interface PortRecommendationProps {
  ports: PortOption[];
  selectedPortNames?: string[];
  onSelectPort?: (port: PortOption) => void;
}

export const PortRecommendation: React.FC<PortRecommendationProps> = ({
  ports,
  selectedPortNames = [],
  onSelectPort,
}) => {
  const normalizedSelected = selectedPortNames.map((n) => n.trim().toLowerCase());

  return (
    <div className="overflow-x-auto border border-[#DDD8D0] bg-white">
      <table className="w-full min-w-[680px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-[#DDD8D0] bg-[#F0EDE7]/70 text-xs font-semibold uppercase tracking-wider text-[#57534E]">
            <th className="px-4 py-3">Port / Terminal</th>
            <th className="px-4 py-3">Role</th>
            <th className="px-4 py-3">Est. Congestion</th>
            <th className="px-4 py-3">Est. Avg. Dwell</th>
            <th className="px-4 py-3">Online Customs</th>
            <th className="px-4 py-3">Why Recommended</th>
            {onSelectPort && <th className="px-4 py-3 text-right">Action</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#DDD8D0]">
          {ports.map((port) => {
            const isSelected = normalizedSelected.some(
              (s) => s && (s.includes(port.name.toLowerCase()) || port.name.toLowerCase().includes(s))
            );
            return (
              <tr
                key={port.id}
                className={`transition-colors ${
                  isSelected ? 'bg-[#FDF4ED]/70' : 'hover:bg-[#FAF8F5]'
                }`}
              >
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-[#1A1A1A]">{port.name}</span>
                    {port.recommended && (
                      <span className="border border-[#D94E28]/35 bg-[#D94E28]/10 px-1.5 py-0.5 text-xs font-semibold text-[#B43817]">
                        Recommended
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-[#57534E]">{port.country}</span>
                </td>
                <td className="px-4 py-3.5 text-xs font-medium text-[#1A1A1A]">
                  {port.role}
                </td>
                <td className="px-4 py-3.5">
                  <StatusBadge
                    status={
                      port.congestionLevel === 'Low'
                        ? 'Validated'
                        : port.congestionLevel === 'Moderate'
                          ? 'Needs Review'
                          : 'Action Required'
                    }
                  />
                </td>
                <td className="px-4 py-3.5 text-xs tabular-nums text-[#1A1A1A]">
                  {port.avgDwellHours} hrs
                </td>
                <td className="px-4 py-3.5 text-xs text-[#57534E]">
                  {port.customsDigitization}
                </td>
                <td className="px-4 py-3.5 text-xs text-[#57534E] max-w-xs">
                  {port.rationale}
                </td>
                {onSelectPort && (
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => onSelectPort(port)}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium transition-colors ${
                        isSelected
                          ? 'bg-[#1E5631] text-white'
                          : 'border border-[#1A1A1A] bg-white text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white'
                      }`}
                    >
                      {isSelected && <Check className="h-3.5 w-3.5" />}
                      {isSelected ? 'Selected' : 'Use this port'}
                    </button>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
