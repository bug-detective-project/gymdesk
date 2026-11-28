import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { getList } from '../../api/api';
import { request } from '../../api/request.ts';
import { Icon } from '../../components/Icon.tsx';
import type { Location } from '../../types.ts';

const PERIODS = [
  { days: 7, label: '7 days' },
  { days: 30, label: '30 days' },
  { days: 365, label: 'This year' },
];
const noon = (day: string) => new Date(`${day}T12:00:00Z`);
const format = (day: string, options: Intl.DateTimeFormatOptions) => noon(day).toLocaleDateString('en-US', { ...options, timeZone: 'UTC' });
const count = (value: number) => value.toLocaleString('en-US');

/** 6 is "6 to 7 AM", 11 is "11 AM to 12 PM". */
function hourRange(hour: number) {
  const name = (value: number) => ({ number: value % 12 === 0 ? 12 : value % 12, half: value % 24 < 12 ? 'AM' : 'PM' });
  const from = name(hour);
  const to = name(hour + 1);
  return from.half === to.half ? `${from.number} to ${to.number} ${to.half}` : `${from.number} ${from.half} to ${to.number} ${to.half}`;
}

function stayText(minutes: number) {
  return minutes >= 60 ? `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')} min` : `${minutes} min`;
}

/** One bar for each day, or for each month when the period is longer than a month. */
function bars(byDay: any[]) {
  if (byDay.length <= 31) {
    return byDay.map((item: any) => ({ key: item.day, label: byDay.length <= 7 ? format(item.day, { weekday: 'short', day: 'numeric' }).replace(/^(\d+) (\w+)$/, '$2 $1') : format(item.day, { day: 'numeric' }), visits: item.visits }));
  }
  const months = new Map<string, number>();
  byDay.forEach((item: any) => months.set(item.day.slice(0, 7), (months.get(item.day.slice(0, 7)) ?? 0) + item.visits));
  return [...months].map(([month, visits]) => ({ key: month, label: format(`${month}-01`, { month: 'short' }), visits }));
}

export function ReportsPage() {
  const locationId = useSelector((state: any) => state.location.id);
  const [days, setDays] = useState(7);
  const [report, setReport] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [locations, setLocations] = useState<Location[]>([]);
  const query = `days=${days}${locationId === 'all' ? '' : `&locationId=${locationId}`}`;

  useEffect(() => {
    let current = true;
    request<any>(`/api/reports/attendance?${query}`)
      .then((answer) => {
        if (current) {
          setReport(answer);
          setError(null);
        }
      })
      .catch((failure: any) => {
        if (current) {
          setError(failure.message);
        }
      });
    return () => {
      current = false;
    };
  }, [query]);

  useEffect(() => {
    getList('/api/locations', 'locations').then(setLocations);
  }, []);

  const place = locationId === 'all' ? 'All locations' : (locations.find((location) => location.id === locationId)?.name ?? '');
  const columns = report ? bars(report.byDay) : [];
  const highest = Math.max(1, ...columns.map((column) => column.visits));
  const busiest = report ? Math.max(1, ...report.byHour.map((item: any) => item.checkins)) : 1;

  return (
    <>
      <div className="head">
        <div>
          <h1>Attendance</h1>
          <p>{report ? `Visits from ${format(report.from, { weekday: 'long', month: 'short', day: 'numeric' })} to ${format(report.to, { weekday: 'long', month: 'short', day: 'numeric' })} · ${place}` : 'Visits to the gyms'}</p>
        </div>
        <div className="actions">
          <div className="seg" role="group" aria-label="Period">
            {PERIODS.map((period) => (
              <button key={period.days} type="button" aria-pressed={days === period.days} onClick={() => setDays(period.days)}>
                {period.label}
              </button>
            ))}
          </div>
          <a className="btn" href={`/api/reports/attendance.csv?${query}`}>
            <Icon name="download" />
            Export
          </a>
        </div>
      </div>

      {error && (
        <p className="note danger" role="alert">
          <Icon name="alert" />
          {error}
        </p>
      )}

      {report && (
        <>
          <div className="tiles">
            <section className="card tile">
              <p className="k">Visits</p>
              <p className="v num">{count(report.visits)}</p>
              <p className="d">a member counts once a day</p>
            </section>
            <section className="card tile">
              <p className="k">Members who came</p>
              <p className="v num">{count(report.members)}</p>
              <p className="d">{report.members > 0 ? `${(report.visits / report.members).toFixed(2)} visits per member` : 'nobody in the period'}</p>
            </section>
            <section className="card tile">
              <p className="k">
                <Icon name="clock" />
                Busiest hour
              </p>
              <p className="v">{report.busiestHour ? hourRange(report.busiestHour.hour) : 'None'}</p>
              <p className="d">{report.busiestHour ? `${count(report.busiestHour.checkins)} check-ins in the period` : 'No check-ins in the period'}</p>
            </section>
            <section className="card tile">
              <p className="k">Average stay</p>
              <p className="v num">{report.averageStayMinutes === null ? 'None' : stayText(report.averageStayMinutes)}</p>
              <p className="d">from check-in to check-out</p>
            </section>
          </div>

          <div className="cols">
            <section className="card">
              <header>
                <h2>{columns.length > 31 || report.byDay.length > 31 ? 'Visits by month' : 'Visits by day'}</h2>
                <span className="muted small">A visit counts once, even with several check-ins on the same day</span>
              </header>
              <div className="bars" style={{ gridTemplateColumns: `repeat(${columns.length}, 1fr)` }} role="img" aria-label={`Visits by day: ${columns.map((column) => `${column.label} ${column.visits}`).join(', ')}`}>
                {columns.map((column) => (
                  <div key={column.key}>
                    {columns.length <= 13 && <b className="num">{count(column.visits)}</b>}
                    <i style={{ height: `${Math.round((column.visits / highest) * 100)}%` }} />
                  </div>
                ))}
              </div>
              <div className="barlabels" style={{ gridTemplateColumns: `repeat(${columns.length}, 1fr)` }} aria-hidden="true">
                {columns.map((column, index) => (
                  <span key={column.key}>{columns.length <= 13 || index % 5 === 0 ? column.label : ''}</span>
                ))}
              </div>
            </section>
            <section className="card">
              <header>
                <h2>By location</h2>
              </header>
              <table>
                <thead>
                  <tr>
                    <th>Location</th>
                    <th className="right">Visits</th>
                    <th className="right">Members</th>
                  </tr>
                </thead>
                <tbody>
                  {report.byLocation.map((row: any) => (
                    <tr key={row.locationId}>
                      <td>
                        <b>{row.name}</b>
                      </td>
                      <td className="right num">{count(row.visits)}</td>
                      <td className="right num">{count(row.members)}</td>
                    </tr>
                  ))}
                  <tr>
                    <td>
                      <b>{place}</b>
                    </td>
                    <td className="right num">
                      <b>{count(report.visits)}</b>
                    </td>
                    <td className="right num">
                      <b>{count(report.members)}</b>
                    </td>
                  </tr>
                </tbody>
              </table>
              <div className="body">
                <p className="note">
                  <Icon name="users" />A member who trains in two locations counts in both, and once in the total.
                </p>
              </div>
            </section>
          </div>

          <section className="card">
            <header>
              <h2>Check-ins by hour</h2>
              <span className="muted small">5 AM to 9 PM · darker is busier</span>
            </header>
            <div className="hours" aria-hidden="true">
              {report.byHour.map((item: any) => (
                <i key={item.hour} style={{ opacity: 0.15 + 0.85 * (item.checkins / busiest) }} />
              ))}
              {report.byHour.map((item: any) => (
                <span key={item.hour}>{item.hour % 12 === 0 ? 12 : item.hour % 12}</span>
              ))}
            </div>
          </section>
        </>
      )}
    </>
  );
}
