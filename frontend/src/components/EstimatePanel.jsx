import React, { useState } from 'react';
import { exportEstimateCSV } from '../utils/api';

function EstimatePanel({ conditions, onUpdateQuantity, onUpdatePrice, onRemove, totalCost }) {
  const [projectName, setProjectName] = useState('');

  const handleExport = () => {
    if (conditions.length === 0) {
      alert('No items to export');
      return;
    }

    exportEstimateCSV(conditions, projectName || 'Estimate');
  };

  if (conditions.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-12 text-center">
        <svg
          className="mx-auto h-12 w-12 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
        <h3 className="mt-2 text-sm font-medium text-gray-900">No items in estimate</h3>
        <p className="mt-1 text-sm text-gray-500">
          Search for conditions and add them to your estimate
        </p>
      </div>
    );
  }

  const groupedByScope = conditions.reduce((acc, condition) => {
    if (!acc[condition.scope]) {
      acc[condition.scope] = [];
    }
    acc[condition.scope].push(condition);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Current Estimate
            </h2>
            <p className="text-sm text-gray-500">
              {conditions.length} items
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">Total Cost</p>
            <p className="text-2xl font-bold text-gray-900">
              ${totalCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
        </div>

        <div className="flex gap-4">
          <input
            type="text"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            placeholder="Project name (optional)"
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
          <button
            onClick={handleExport}
            className="px-6 py-2 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors"
          >
            Export to CSV
          </button>
        </div>
      </div>

      {/* Estimate Items */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Item
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Unit
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Quantity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total
                </th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {Object.entries(groupedByScope).map(([scope, items]) => (
                <React.Fragment key={scope}>
                  <tr className="bg-gray-50">
                    <td colSpan="6" className="px-6 py-2 text-sm font-semibold text-gray-900">
                      {scope}
                    </td>
                  </tr>
                  {items.map((condition) => {
                    const price = condition.custom_price || condition.price;
                    const lineTotal = price * condition.quantity;

                    return (
                      <tr key={condition.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {condition.item}
                            </div>
                            <div className="text-xs text-gray-500">
                              {condition.category} • {condition.code}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {condition.unit}
                        </td>
                        <td className="px-6 py-4">
                          <input
                            type="number"
                            value={condition.quantity}
                            onChange={(e) => onUpdateQuantity(condition.id, parseFloat(e.target.value) || 0)}
                            min="0"
                            step="0.01"
                            className="w-24 px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          />
                        </td>
                        <td className="px-6 py-4">
                          <input
                            type="number"
                            value={condition.custom_price || condition.price}
                            onChange={(e) => onUpdatePrice(condition.id, parseFloat(e.target.value) || null)}
                            min="0"
                            step="0.01"
                            className="w-28 px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          />
                        </td>
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">
                          ${lineTotal.toFixed(2)}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => onRemove(condition.id)}
                            className="text-red-600 hover:text-red-800"
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default EstimatePanel;
