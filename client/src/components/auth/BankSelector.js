import React from "react";
import { ChevronDown } from "lucide-react";

const BankSelector = ({ selectedBank, onBankChange, banks }) => {
  return (
    <div className="relative">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Banco
      </label>
      <div className="relative">
        <select
          value={selectedBank}
          onChange={(e) => onBankChange(e.target.value)}
          className="w-full appearance-none bg-white border border-gray-300 rounded-md px-4 py-3 pr-10 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">Seleccionar banco</option>
          {banks.map((bank) => (
            <option key={bank.id} value={bank.id}>
              {bank.name}
            </option>
          ))}
        </select>
        <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
          <ChevronDown className="w-4 h-4 text-gray-400" />
        </div>
      </div>
    </div>
  );
};

export default BankSelector;
