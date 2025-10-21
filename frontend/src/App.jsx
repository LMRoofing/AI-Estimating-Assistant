import React, { useState } from 'react';
import SearchBar from './components/SearchBar';
import ConditionList from './components/ConditionList';
import EstimatePanel from './components/EstimatePanel';
import ImportPanel from './components/ImportPanel';

function App() {
  const [searchResults, setSearchResults] = useState([]);
  const [selectedConditions, setSelectedConditions] = useState([]);
  const [activeTab, setActiveTab] = useState('search'); // search, estimate, import

  const handleAddToEstimate = (condition) => {
    const existing = selectedConditions.find(c => c.id === condition.id);
    if (!existing) {
      setSelectedConditions([
        ...selectedConditions,
        { ...condition, quantity: 1, custom_price: null }
      ]);
    }
  };

  const handleUpdateQuantity = (conditionId, quantity) => {
    setSelectedConditions(prev =>
      prev.map(c => c.id === conditionId ? { ...c, quantity } : c)
    );
  };

  const handleUpdatePrice = (conditionId, price) => {
    setSelectedConditions(prev =>
      prev.map(c => c.id === conditionId ? { ...c, custom_price: price } : c)
    );
  };

  const handleRemoveCondition = (conditionId) => {
    setSelectedConditions(prev => prev.filter(c => c.id !== conditionId));
  };

  const totalCost = selectedConditions.reduce((sum, c) => {
    const price = c.custom_price || c.price;
    return sum + (price * c.quantity);
  }, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Construction Estimator
              </h1>
              <p className="text-sm text-gray-500">EDGE AI Assistant</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab('search')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeTab === 'search'
                    ? 'bg-primary-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Search
              </button>
              <button
                onClick={() => setActiveTab('estimate')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors relative ${
                  activeTab === 'estimate'
                    ? 'bg-primary-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Estimate
                {selectedConditions.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {selectedConditions.length}
                  </span>
                )}
              </button>
              <button
                onClick={() => setActiveTab('import')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeTab === 'import'
                    ? 'bg-primary-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Import
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
        {activeTab === 'search' && (
          <div className="space-y-6">
            <SearchBar onSearchResults={setSearchResults} />
            <ConditionList
              conditions={searchResults}
              onAddToEstimate={handleAddToEstimate}
              selectedConditions={selectedConditions}
            />
          </div>
        )}

        {activeTab === 'estimate' && (
          <EstimatePanel
            conditions={selectedConditions}
            onUpdateQuantity={handleUpdateQuantity}
            onUpdatePrice={handleUpdatePrice}
            onRemove={handleRemoveCondition}
            totalCost={totalCost}
          />
        )}

        {activeTab === 'import' && <ImportPanel />}
      </main>
    </div>
  );
}

export default App;
