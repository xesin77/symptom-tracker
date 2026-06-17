import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { HomePage } from '@/pages/HomePage';
import { TimelinePage } from '@/pages/TimelinePage';
import { DashboardPage } from '@/pages/DashboardPage';
import { ReportPage } from '@/pages/ReportPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { useAppData } from '@/hooks/useAppData';

function App() {
  const { data, addRecord, addSymptom, deleteRecord, updateSymptom, deleteSymptom, setOnboarded } = useAppData();

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={
            <HomePage
              data={data}
              addRecord={addRecord}
              addSymptom={addSymptom}
              setOnboarded={setOnboarded}
            />
          } />
          <Route path="/timeline" element={<TimelinePage data={data} deleteRecord={deleteRecord} />} />
          <Route path="/dashboard" element={<DashboardPage data={data} />} />
          <Route path="/report" element={<ReportPage data={data} />} />
          <Route path="/settings" element={
            <SettingsPage
              data={data}
              updateSymptom={updateSymptom}
              deleteSymptom={deleteSymptom}
            />
          } />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
