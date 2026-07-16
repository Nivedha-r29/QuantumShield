import React, { useState } from 'react'
import Sidebar from '../components/Sidebar.jsx'
import Topbar from '../components/Topbar.jsx'
import StatCards from '../components/StatCards.jsx'
import LiveThreatMap from '../components/LiveThreatMap.jsx'
import AIThreatTimeline from '../components/AIThreatTimeline.jsx'
import RiskTrendChart from '../components/RiskTrendChart.jsx'
import RiskDistributionChart from '../components/RiskDistributionChart.jsx'
import AttackCategoriesChart from '../components/AttackCategoriesChart.jsx'
import LoginHeatmap from '../components/LoginHeatmap.jsx'
import UserBehaviorCard from '../components/UserBehaviorCard.jsx'
import AIExplanationPanel from '../components/AIExplanationPanel.jsx'
import ThreatTimeline from '../components/ThreatTimeline.jsx'
import NetworkGraph from '../components/NetworkGraph.jsx'
import LiveThreatFeed from '../components/LiveThreatFeed.jsx'
import RecentAlerts from '../components/RecentAlerts.jsx'

// Import New Views
import UsersView from '../components/views/UsersView.jsx'
import ThreatsView from '../components/views/ThreatsView.jsx'
import AuditLogsView from '../components/views/AuditLogsView.jsx'
import AnalyticsView from '../components/views/AnalyticsView.jsx'
import AlertsView from '../components/views/AlertsView.jsx'
import SettingsView from '../components/views/SettingsView.jsx'

function DashboardOverview() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-xl font-semibold">Overview</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Insider threat &amp; privileged access monitoring, in real time.
        </p>
      </div>

      <StatCards />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <LiveThreatMap />
        <AIThreatTimeline />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <UserBehaviorCard />
        <AIExplanationPanel />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <RiskTrendChart />
        <RiskDistributionChart />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AttackCategoriesChart />
        <LoginHeatmap />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ThreatTimeline />
        <NetworkGraph />
      </div>

      <LiveThreatFeed />

      <RecentAlerts />
    </div>
  )
}

export default function Dashboard() {
  const [active, setActive] = useState('Dashboard')

  const renderContent = () => {
    switch (active) {
      case 'Dashboard':
        return <DashboardOverview />
      case 'Users':
        return <UsersView />
      case 'Insider Threats':
        return <ThreatsView />
      case 'Audit Logs':
        return <AuditLogsView />
      case 'Analytics':
        return <AnalyticsView />
      case 'Alerts':
        return <AlertsView />
      case 'Settings':
        return <SettingsView />
      default:
        return <DashboardOverview />
    }
  }

  return (
    <div className="min-h-screen bg-bg text-white flex">
      <Sidebar active={active} setActive={setActive} />

      <div className="flex-1 flex flex-col min-w-0">
        <Topbar />

        <main className="flex-1 overflow-y-auto p-6 grid-bg">
          {renderContent()}
        </main>
      </div>
    </div>
  )
}

