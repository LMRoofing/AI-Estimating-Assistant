import React from 'react';

function ConditionList({ conditions, onAddToEstimate, selectedConditions }) {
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
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
        <h3 className="mt-2 text-sm font-medium text-gray-900">No results</h3>
        <p className="mt-1 text-sm text-gray-500">
          Try searching for a scope like "TPO roof" or "concrete repair"
        </p>
      </div>
    );
  }

  const isSelected = (conditionId) => {
    return selectedConditions.some(c => c.id === conditionId);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">
          Search Results ({conditions.length})
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Click "Add to Estimate" to include items in your estimate
        </p>
      </div>

      <div className="divide-y divide-gray-200">
        {conditions.map((condition) => (
          <div
            key={condition.id}
            className="px-6 py-4 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                    {condition.scope}
                  </span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                    {condition.category}
                  </span>
                  <span className="text-xs text-gray-500 font-mono">
                    {condition.code}
                  </span>
                  {condition.score && (
                    <span className="text-xs text-gray-400">
                      Match: {Math.round(condition.score * 100)}%
                    </span>
                  )}
                </div>

                <h3 className="text-base font-medium text-gray-900 mb-1">
                  {condition.item}
                </h3>

                {condition.notes && (
                  <p className="text-sm text-gray-600 mb-2">{condition.notes}</p>
                )}

                <div className="flex items-center gap-4 text-sm">
                  <span className="font-medium text-gray-900">
                    ${condition.price.toFixed(2)} / {condition.unit}
                  </span>
                </div>
              </div>

              <button
                onClick={() => onAddToEstimate(condition)}
                disabled={isSelected(condition.id)}
                className={`ml-4 px-4 py-2 rounded-lg font-medium transition-colors ${
                  isSelected(condition.id)
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-primary-500 text-white hover:bg-primary-600'
                }`}
              >
                {isSelected(condition.id) ? 'Added' : 'Add to Estimate'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ConditionList;
