/**
 * Agents Page - Dashboard for Cashflow and Receivables Agents
 */

import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import CashflowAgent from '../components/agents/CashflowAgent';
import ReceivablesAgent from '../components/agents/ReceivablesAgent';
import { Activity, Users } from 'lucide-react';

const AgentsPage: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'cashflow' | 'receivables'>('cashflow');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">AI Agents</h1>
        <p className="text-gray-600 mt-2">
          Autonomous monitoring and analysis powered by AI
        </p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('cashflow')}
            className={`
              flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors
              ${
                activeTab === 'cashflow'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }
            `}
          >
            <Activity className="w-5 h-5" />
            Cashflow Agent
          </button>
          <button
            onClick={() => setActiveTab('receivables')}
            className={`
              flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors
              ${
                activeTab === 'receivables'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }
            `}
          >
            <Users className="w-5 h-5" />
            Receivables Agent
          </button>
        </nav>
      </div>

      {/* Agent Content */}
      <div>
        {activeTab === 'cashflow' && user && 'uid' in user && <CashflowAgent userId={user.uid} />}
        {activeTab === 'receivables' && <ReceivablesAgent />}
      </div>
    </div>
  );
};

export default AgentsPage;
