import { useState } from 'react'
import './App.css'
import { FileUpload } from './components/FileUpload'
import { CallInsights } from './components/CallInsights';

function App() {
  const [callLogs, setCallLogs] = useState([]);

  return (
    <>
      <div className="min-h-screen bg-gray-100 p-6">
        <h1 className="text-3xl font-bold mb-6 text-center">
          Call Log Analyzer
        </h1>
        <FileUpload setCallLogs={setCallLogs} />
        {callLogs.length > 0 && <CallInsights callLogs={callLogs} />}
      </div>
    </>
  );
}

export default App
