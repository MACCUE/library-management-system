import { useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const SPACES = [
  { id: 'study-room-a', name: 'Quiet Study Room A' },
  { id: 'study-room-b', name: 'Group Collaboration Room B' },
  { id: 'computer-lab', name: 'Digital Media & Computer Lab' },
  { id: 'reading-pod', name: 'Individual Reading Pod' },
];

export default function SpaceBookingPage() {
  const [space, setSpace] = useState(SPACES[0].id);
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [status, setStatus] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ space, date, startTime, endTime }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.message || 'Failed to submit space booking');
      }

      setStatus('Space booked successfully!');
    } catch (err) {
      setStatus(err.message);
    }
  };

  return (
    <div style={{ maxWidth: '480px', margin: '2rem auto' }}>
      <h2>Book a Library Space</h2>
      {status && <p>{status}</p>}
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="space-select">Space</label>
          <select
            id="space-select"
            value={space}
            onChange={(e) => setSpace(e.target.value)}
            required
          >
            {SPACES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="booking-date">Date</label>
          <input
            id="booking-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="start-time">Start Time</label>
          <input
            id="start-time"
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="end-time">End Time</label>
          <input
            id="end-time"
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            required
          />
        </div>

        <button type="submit">Reserve Space</button>
      </form>
    </div>
  );
}
