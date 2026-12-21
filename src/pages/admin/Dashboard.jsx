import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Building2,
  CalendarDays,
  Check,
  Clock3,
  MessageSquare,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { api } from '../../lib/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { formatDate, formatPrice, statusLabel, thumb } from '../../lib/format.js';

function ActivityChart({ data = [] }) {
  const width = 760;
  const height = 230;
  const padX = 36;
  const padY = 26;
  const max = Math.max(1, ...data.flatMap((item) => [item.properties, item.enquiries]));
  const stepX = data.length > 1 ? (width - padX * 2) / (data.length - 1) : 0;
  const point = (value, index) => ({
    x: padX + index * stepX,
    y: height - padY - (value / max) * (height - padY * 2),
  });
  const lines = useMemo(
    () =>
      ['properties', 'enquiries'].map((key) => {
        const points = data.map((item, index) => point(item[key], index));
        const line = points.map((item) => `${item.x},${item.y}`).join(' ');
        const area = `${padX},${height - padY} ${line} ${width - padX},${height - padY}`;
        return { key, points, line, area };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data],
  );

  return (
    <div className="activity-chart">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Property and enquiry activity over six months">
        {[0.25, 0.5, 0.75, 1].map((fraction) => {
          const y = height - padY - fraction * (height - padY * 2);
          return <line key={fraction} x1={padX} x2={width - padX} y1={y} y2={y} className="chart-grid" />;
        })}
        <polygon points={lines[0].area} className="chart-area chart-area-properties" />
        <polyline points={lines[0].line} className="chart-line chart-line-properties" />
        <polyline points={lines[1].line} className="chart-line chart-line-enquiries" />
        {data.map((item, index) => (
          <text key={item.key} x={padX + index * stepX} y={height - 6} className="chart-label">
            {item.label}
          </text>
        ))}
        {lines.map((line) =>
          line.points.map((item, index) => (
            <circle
              key={`${line.key}-${index}`}
              cx={item.x}
              cy={item.y}
              r="3.5"
              className={`chart-dot chart-dot-${line.key}`}
            />
          )),
        )}
      </svg>
      <div className="chart-legend">
        <span><i className="legend-properties" /> Properties</span>
        <span><i className="legend-enquiries" /> Enquiries</span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { notify } = useToast();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  async function load() {
    try {
      const result = await api('/api/admin/stats');
      setStats(result.data);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function updateStatus(id, status) {
    try {
      await api(`/api/admin/properties/${id}/status`, {
        method: 'PATCH',
        body: { status },
      });
      notify(status === 'approved' ? 'Residence approved and published.' : 'Listing declined.');
      load();
    } catch (requestError) {
      notify(requestError.message, 'error');
    }
  }

  if (!stats) {
    return (
      <div className="admin-loading">
        {error || 'Loading the studio overview…'}
      </div>
    );
  }

  const cards = [
    {
      label: 'Portfolio value',
      value: formatPrice(stats.properties.portfolioValue),
      note: `${stats.properties.approved} live residences`,
      icon: TrendingUp,
    },
    {
      label: 'Total listings',
      value: stats.properties.total,
      note: `${stats.properties.pending} awaiting review`,
      icon: Building2,
    },
    {
      label: 'Clients & agents',
      value: stats.users.total,
      note: `${stats.users.agents} advisors · ${stats.users.clients} clients`,
      icon: Users,
    },
    {
      label: 'Open enquiries',
      value: stats.enquiries.new,
      note: `${stats.enquiries.total} all time`,
      icon: MessageSquare,
    },
  ];

  return (
    <div className="admin-dashboard">
      <div className="admin-stat-grid">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <article key={card.label} className="admin-stat-card">
              <div className="admin-stat-top">
                <span>{card.label}</span>
                <Icon size={18} strokeWidth={1.3} />
              </div>
              <strong>{card.value}</strong>
              <small>{card.note}</small>
            </article>
          );
        })}
      </div>

      <div className="admin-dashboard-grid">
        <section className="admin-panel admin-activity">
          <div className="admin-panel-head">
            <div>
              <p className="eyebrow">Last six months</p>
              <h2>Activity</h2>
            </div>
            <div className="admin-mini-stats">
              <span><strong>{stats.viewings.pending}</strong> viewings pending</span>
              <span><strong>{stats.properties.featured}</strong> featured</span>
            </div>
          </div>
          <ActivityChart data={stats.activity} />
        </section>

        <section className="admin-panel">
          <div className="admin-panel-head">
            <div>
              <p className="eyebrow">Composition</p>
              <h2>By category</h2>
            </div>
          </div>
          <div className="admin-bars">
            {stats.categories.map((category) => {
              const max = Math.max(...stats.categories.map((item) => item.count), 1);
              return (
                <div key={category.name} className="admin-bar-row">
                  <span>{category.name}</span>
                  <div><i style={{ width: `${(category.count / max) * 100}%` }} /></div>
                  <strong>{category.count}</strong>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <div className="admin-dashboard-grid admin-dashboard-grid-even">
        <section className="admin-panel">
          <div className="admin-panel-head">
            <div>
              <p className="eyebrow">Review queue</p>
              <h2>Recent listings</h2>
            </div>
            <Link to="/admin/properties" className="text-link">
              All properties <ArrowUpRight size={13} />
            </Link>
          </div>
          <div className="admin-recent-list">
            {stats.recentProperties.map((property) => (
              <div key={property.id} className="admin-recent-property">
                <img src={thumb(property.images?.[0]?.url)} alt="" />
                <div className="admin-recent-copy">
                  <strong>{property.title}</strong>
                  <span>{property.location} · {formatPrice(property.price, property.listingType)}</span>
                  <small>{formatDate(property.createdAt)}</small>
                </div>
                <span className={`admin-status admin-status-${property.status}`}>
                  {statusLabel(property.status)}
                </span>
                {property.status === 'pending' ? (
                  <div className="admin-row-actions">
                    <button
                      type="button"
                      className="admin-icon-success"
                      onClick={() => updateStatus(property.id, 'approved')}
                      aria-label="Approve property"
                    >
                      <Check size={14} />
                    </button>
                    <button
                      type="button"
                      className="admin-icon-danger"
                      onClick={() => updateStatus(property.id, 'rejected')}
                      aria-label="Reject property"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </section>

        <section className="admin-panel">
          <div className="admin-panel-head">
            <div>
              <p className="eyebrow">Correspondence</p>
              <h2>Recent enquiries</h2>
            </div>
            <Link to="/admin/enquiries" className="text-link">
              All enquiries <ArrowUpRight size={13} />
            </Link>
          </div>
          <div className="admin-enquiry-list">
            {stats.recentEnquiries.map((enquiry) => (
              <article key={enquiry.id}>
                <div>
                  <span className={`admin-status admin-status-${enquiry.status}`}>
                    {statusLabel(enquiry.status)}
                  </span>
                  <small>{formatDate(enquiry.createdAt)}</small>
                </div>
                <h3>{enquiry.name}</h3>
                <p>{enquiry.message}</p>
                <div>
                  <span>{enquiry.email}</span>
                  {enquiry.property ? (
                    <Link to={`/properties/${enquiry.property.slug}`}>
                      {enquiry.property.title} <ArrowUpRight size={12} />
                    </Link>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      <section className="admin-panel admin-quick">
        <div className="admin-panel-head">
          <div>
            <p className="eyebrow">At a glance</p>
            <h2>The studio today</h2>
          </div>
        </div>
        <div className="admin-quick-grid">
          <Link to="/admin/properties">
            <Building2 size={19} strokeWidth={1.3} />
            <strong>{stats.properties.pending}</strong>
            <span>Listings awaiting approval</span>
            <ArrowUpRight size={14} />
          </Link>
          <Link to="/admin/viewings">
            <CalendarDays size={19} strokeWidth={1.3} />
            <strong>{stats.viewings.pending}</strong>
            <span>Viewing requests to confirm</span>
            <ArrowUpRight size={14} />
          </Link>
          <Link to="/admin/users">
            <Users size={19} strokeWidth={1.3} />
            <strong>{stats.users.agents}</strong>
            <span>Advisors in the practice</span>
            <ArrowUpRight size={14} />
          </Link>
          <Link to="/admin/enquiries">
            <Clock3 size={19} strokeWidth={1.3} />
            <strong>{stats.enquiries.new}</strong>
            <span>New enquiries to answer</span>
            <ArrowUpRight size={14} />
          </Link>
        </div>
      </section>
    </div>
  );
}
