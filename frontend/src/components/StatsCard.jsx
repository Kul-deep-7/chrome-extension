const StatsCard = ({ title, value, subtitle, icon }) => {
  return (
    <div className="stats-card">
      <div className="stats-icon">{icon}</div>
      <div className="stats-body">
        <p className="stats-title">{title}</p>
        <h2 className="stats-value">{value}</h2>
        {subtitle && <p className="stats-subtitle">{subtitle}</p>}
      </div>
    </div>
  );
};

export default StatsCard;
