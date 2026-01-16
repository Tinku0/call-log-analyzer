import React, { useMemo } from "react";

export const CallInsights = ({ callLogs }) => {
    
  const insights = useMemo(() => {
    const totalCalls = callLogs.length;
    const totalDuration = callLogs.reduce((a, c) => a + c.duration, 0);

    // Frequency map for number of calls
    const freqMap = {};
    const durationMap = {};
    callLogs.forEach((c) => {
      freqMap[c.number] = (freqMap[c.number] || 0) + 1;
      durationMap[c.number] = (durationMap[c.number] || 0) + c.duration;
    });

    const mostCalled = Object.entries(freqMap)
      .map(([number, count]) => ({ number, count }))
      .sort((a, b) => b.count - a.count)[0];

    const mostTalked = Object.entries(durationMap)
      .map(([number, duration]) => ({ number, duration }))
      .sort((a, b) => b.duration - a.duration)[0];

    // Sorted list of numbers by total duration
    const sortedByDuration = Object.entries(durationMap)
      .map(([number, duration]) => ({
        number,
        duration,
        calls: freqMap[number],
      }))
      .sort((a, b) => b.duration - a.duration);

    // Peak hours
    const hourMap = {};
    callLogs.forEach((c) => {
      const [day, month, year] = c.date.split("-");
      const [hours] = c.time.split(":");
      const h = Number(hours); // just hour
      hourMap[h] = (hourMap[h] || 0) + 1;
    });
    const peakHour = Object.entries(hourMap)
      .map(([hour, count]) => ({ hour: Number(hour), count }))
      .sort((a, b) => b.count - a.count)[0];

    return {
      totalCalls,
      totalDuration,
      mostCalled,
      mostTalked,
      peakHour,
      sortedByDuration,
    };
  }, [callLogs]);

  return (
    <div className="max-w-4xl mx-auto bg-white p-6 rounded-xl shadow space-y-6">
      <h2 className="text-2xl font-semibold mb-4 text-center">
        📊 Call Insights
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg">
          <h3 className="font-medium text-gray-700">Total Calls</h3>
          <p className="text-xl font-bold">{insights.totalCalls}</p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg">
          <h3 className="font-medium text-gray-700">Total Duration (sec)</h3>
          <p className="text-xl font-bold">{insights.totalDuration}</p>
        </div>
        <div className="bg-yellow-50 p-4 rounded-lg">
          <h3 className="font-medium text-gray-700">Most Called Number</h3>
          <p className="text-lg font-bold">{insights.mostCalled?.number}</p>
          <p className="text-sm">Calls: {insights.mostCalled?.count}</p>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg">
          <h3 className="font-medium text-gray-700">Most Talked Number</h3>
          <p className="text-lg font-bold">{insights.mostTalked?.number}</p>
          <p className="text-sm">
            Duration: {insights.mostTalked?.duration} sec
          </p>
        </div>
        <div className="bg-pink-50 p-4 rounded-lg">
          <h3 className="font-medium text-gray-700">Peak Hour</h3>
          <p className="text-xl font-bold">{insights.peakHour?.hour}:00</p>
          <p className="text-sm">Calls: {insights.peakHour?.count}</p>
        </div>
      </div>

      <div>
        <h3 className="text-xl font-semibold mb-2">
          📞 Numbers by Total Talk Duration
        </h3>
        <ul className="divide-y divide-gray-200 border rounded-lg">
          {insights.sortedByDuration.map((n, idx) => (
            <li
              key={n.number}
              className="flex justify-between p-3 hover:bg-gray-50 transition"
            >
              <span>
                {idx + 1}. {n.number}
              </span>
              <span>
                {n.duration} sec ({n.calls} calls)
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
